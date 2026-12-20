import { mesesEntre, sumarMeses } from '../lib/calendario'
import { digitoVerificacion } from '../lib/nit'
import { cuota, montoPorCuota, redondearAMillon } from './calculo'
import {
  techoTasa,
  usuraVigente,
  type Configuracion,
  type PerfilPrestamo,
  type Sector,
} from './configuracion'

export type Salida = 'preaprobado' | 'contraoferta' | 'asesor' | 'no_por_ahora' | 'no_validado'

export type CodigoRazon =
  | 'R01'
  | 'R02'
  | 'R03'
  | 'R04'
  | 'R05'
  | 'R06'
  | 'R07'
  | 'R08'
  | 'R09'
  | 'R10'
  /** El perfil o la garantía piden acompañamiento, sin importar el monto. */
  | 'R11'
  /** La usura cargada está vencida: no se emiten ofertas. */
  | 'R12'

export type Tamano = 'micro' | 'pequena' | 'mediana' | 'grande'

export interface Declarado {
  nit: string
  digito: string
  montoPedido: number
  plazo: number
  ventasAnuales: number
  cuotasActuales: number
  conFng: boolean
  garantiaReal: boolean
  /** Análisis hechos desde este dispositivo en las últimas 24 horas, sin contar este. */
  intentosPrevios: number
}

/** Lo consultado en las fuentes, ya reducido a lo que las reglas necesitan. */
export interface Consultado {
  registro: {
    activa: boolean
    ultimoAnoRenovado: number
    fechaMatricula: string
    cedulaCoincide: boolean
    /** Días desde el último cambio de representante, dirección o correo. */
    diasDesdeCambio: number | null
    limiteFacultades: number | null
    sector: Sector
  } | null
  coincidenciasListas: number
  calificacion: number
  morasActivas: number
  moras12Meses: number
  cuotasReportadas: number
  mesesFacturacion: number
}

export interface Decision {
  salida: Salida
  codigos: CodigoRazon[]
  perfilId: string | null
  tamano: Tamano | null
  montoPedido: number
  /** Lo que se ofrece. Cero si no hay oferta. */
  monto: number
  plazo: number
  plazoMax: number
  tasaEA: number
  cuota: number
  conFng: boolean
  /** Monto hasta el que se puede ajustar la oferta en línea. */
  montoMaximo: number
  excedeFacultades: boolean
  volverDesde: string | null
}

const UVT_2026 = 52_374

/** Topes en UVT del Decreto 957 de 2019. Los demás sectores usan los de manufactura. */
const TOPES_UVT = {
  manufactura: [23_563, 204_995, 1_736_565],
  servicios: [32_988, 131_951, 483_034],
  comercio: [44_769, 431_196, 2_160_692],
} as const

export function tamanoEmpresa(ventasAnuales: number, sector: Sector): Tamano {
  const [micro, pequena, mediana] =
    TOPES_UVT[sector === 'servicios' || sector === 'comercio' ? sector : 'manufactura']
  const uvt = ventasAnuales / UVT_2026
  if (uvt <= micro) return 'micro'
  if (uvt <= pequena) return 'pequena'
  return uvt <= mediana ? 'mediana' : 'grande'
}

/** Mejor calificación, menor tasa; siempre entre el piso y el techo legal. */
export function tasaDelPerfil(
  perfil: PerfilPrestamo,
  calificacion: number,
  tasas: Configuracion['tasas'],
) {
  const rango = perfil.calificacionMax - perfil.calificacionMin
  const avance = rango > 0 ? (calificacion - perfil.calificacionMin) / rango : 1
  const acotado = Math.min(1, Math.max(0, avance))
  const tasa = perfil.tasaMax - acotado * (perfil.tasaMax - perfil.tasaMin)
  return Math.min(Math.max(tasa, tasas.piso), techoTasa(tasas))
}

const acotar = (valor: number, minimo: number, maximo: number) =>
  Math.min(Math.max(valor, minimo), maximo)

/** Decide una solicitud. Función pura: misma entrada, misma salida. `hoy` es YYYY-MM-DD. */
export function decidir(
  declarado: Declarado,
  consultado: Consultado,
  config: Configuracion,
  hoy: string,
): Decision {
  const { reglas, tasas } = config
  const { registro } = consultado
  const base: Decision = {
    salida: 'no_validado',
    codigos: [],
    perfilId: null,
    tamano: null,
    montoPedido: declarado.montoPedido,
    monto: 0,
    plazo: declarado.plazo,
    plazoMax: declarado.plazo,
    tasaEA: 0,
    cuota: 0,
    conFng: declarado.conFng,
    montoMaximo: 0,
    excedeFacultades: false,
    volverDesde: null,
  }

  // 1. Validación de la empresa.
  const validacion: CodigoRazon[] = []
  const registroVigente =
    registro?.activa && registro.ultimoAnoRenovado >= Number(hoy.slice(0, 4)) - 1
  if (digitoVerificacion(declarado.nit) !== declarado.digito) validacion.push('R06')
  else if (!registroVigente) validacion.push('R05')
  else if (!registro.cedulaCoincide) validacion.push('R06')
  if (registro?.diasDesdeCambio != null && registro.diasDesdeCambio <= reglas.diasCambioReciente) {
    validacion.push('R07')
  }
  if (declarado.intentosPrevios >= reglas.intentosMax && !validacion.includes('R06')) {
    validacion.push('R06')
  }
  if (validacion.length > 0 || !registro) return { ...base, codigos: validacion }

  // 2. Exclusiones.
  const ingresos = declarado.ventasAnuales / 12
  const flujo = ingresos * reglas.margenes[registro.sector]
  const cuotas = Math.max(declarado.cuotasActuales, consultado.cuotasReportadas)
  const cobertura = cuotas > 0 ? flujo / cuotas : Infinity
  const meses = mesesEntre(registro.fechaMatricula, hoy)
  const tamano = tamanoEmpresa(declarado.ventasAnuales, registro.sector) // 3.
  const volver = sumarMeses(hoy, reglas.mesesParaVolver)

  const exclusiones: CodigoRazon[] = []
  if (consultado.coincidenciasListas > 0) exclusiones.push('R03')
  if (meses < reglas.mesesMatriculaMin) exclusiones.push('R01')
  if (consultado.morasActivas > 0) exclusiones.push('R02')
  if (cobertura < reglas.coberturaExclusion) exclusiones.push('R04')
  if (exclusiones.length > 0) {
    const cumple = sumarMeses(registro.fechaMatricula, reglas.mesesMatriculaMin)
    const soloEdad = exclusiones.every((codigo) => codigo === 'R01')
    const volverDesde = soloEdad || cumple > volver ? cumple : volver
    return { ...base, salida: 'no_por_ahora', codigos: exclusiones, tamano, volverDesde }
  }

  // 4. Perfil: el primero cuyas condiciones cumple.
  const perfil = config.perfiles.find(
    (p) =>
      p.activo &&
      meses >= p.mesesMatriculaMin &&
      consultado.calificacion >= p.calificacionMin &&
      (p.moras12MesesMax === null || consultado.moras12Meses <= p.moras12MesesMax) &&
      cobertura >= p.coberturaMin &&
      consultado.mesesFacturacion >= p.mesesFacturacionMin,
  )
  const sinCapacidad: Decision = {
    ...base,
    salida: 'no_por_ahora',
    codigos: ['R04'],
    tamano,
    perfilId: perfil?.id ?? null,
    volverDesde: volver,
  }
  if (!perfil) {
    // Sin caja para una cuota más es un "no por ahora"; el resto lo mira una persona.
    if (cobertura < reglas.coberturaMin) return sinCapacidad
    return { ...base, salida: 'asesor', codigos: ['R11'], tamano }
  }

  // 5. Monto.
  const conFng = declarado.conFng || perfil.exigeFng
  const plazo = acotar(declarado.plazo, perfil.plazoMin, perfil.plazoMax)
  const tasaEA = tasaDelPerfil(perfil, consultado.calificacion, tasas)
  const coberturaNueva = declarado.conFng ? reglas.coberturaMinFng : reglas.coberturaMin
  const cuotaMaxima = Math.max(
    0,
    Math.min(flujo / coberturaNueva - cuotas, reglas.cuotaSobreIngresosMax * ingresos),
  )
  const montoMaximo = redondearAMillon(
    Math.min(
      perfil.topeVentas * declarado.ventasAnuales,
      montoPorCuota(cuotaMaxima, tasaEA, plazo),
      reglas.montoMax,
    ),
  )
  const monto = redondearAMillon(Math.min(declarado.montoPedido, montoMaximo))
  const evaluada: Decision = {
    ...base,
    tamano,
    perfilId: perfil.id,
    monto,
    plazo,
    plazoMax: perfil.plazoMax,
    tasaEA,
    cuota: monto > 0 ? Math.round(cuota(monto, tasaEA, plazo)) : 0,
    conFng,
    montoMaximo,
    excedeFacultades: registro.limiteFacultades !== null && monto > registro.limiteFacultades,
  }

  // 6. Canal.
  const canal: CodigoRazon[] = []
  if (declarado.montoPedido > reglas.umbralAsesor) canal.push('R08')
  if (perfil.canal === 'asistido' || declarado.garantiaReal) canal.push('R11')
  if (!usuraVigente(tasas, hoy)) canal.push('R12')
  if (canal.length > 0) return { ...evaluada, salida: 'asesor', codigos: canal }

  // 7. Oferta.
  if (monto < reglas.montoMin) return sinCapacidad
  const codigos: CodigoRazon[] = []
  // Contra el máximo y no contra el monto ya redondeado: bajar a millones no es una contraoferta.
  const esContraoferta = montoMaximo < declarado.montoPedido * 0.95
  if (esContraoferta) codigos.push('R10')
  if (evaluada.excedeFacultades) codigos.push('R09')
  // Ajustar en línea no puede cruzar el umbral del asesor ni las facultades del representante.
  const limites = [montoMaximo, Math.max(monto, reglas.umbralAsesor)]
  if (registro.limiteFacultades !== null) limites.push(Math.max(monto, registro.limiteFacultades))
  return {
    ...evaluada,
    montoMaximo: Math.min(...limites),
    salida: esContraoferta ? 'contraoferta' : 'preaprobado',
    codigos,
  }
}
