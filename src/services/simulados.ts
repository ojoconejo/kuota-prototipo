import { azar } from '../lib/azar'
import { fechaISO, sumarMeses } from '../lib/calendario'
import { aRegistro, type FilaRues } from './registro'
import type { Municipio, Resultado, Servicios } from './tipos'

// Dentro del paquete y no por red: así la demo funciona sin internet.
const archivos = import.meta.glob<unknown>('./mocks/*/*.json', { eager: true, import: 'default' })

export interface DatosEscenario {
  id: string
  nit: string
  ventas: number
  monto: number
  plazo: number
  destino: string
  cicloCobro: string
  cuotas: number
  cedula: string
  nombre: string
  correo: string
  celular: string
}

const NITS: Record<string, string> = {
  900111111: 'preaprobado',
  900222222: 'contraoferta',
  900333333: 'asesor',
  900444444: 'no-por-ahora',
  900555555: 'no-validado',
  900666666: 'reciente',
  900777777: 'facultades',
}

/** Los NIT de los escenarios están reservados: nunca se consultan en una fuente real. */
export const escenarioDe = (nit: string) => NITS[nit] ?? null

const leer = <T>(fuente: string, escenario: string) =>
  structuredClone(archivos[`./mocks/${fuente}/${escenario}.json`]) as T

let conLatencia = true
export const simularLatencia = (activa: boolean) => {
  conLatencia = activa
}

/** Entre 600 y 1.800 ms, siempre lo mismo para la misma consulta. */
const esperar = (semilla: string) =>
  new Promise<void>((listo) => {
    if (conLatencia) setTimeout(listo, 600 + azar(semilla) * 1200)
    else listo()
  })

/** Responde con el archivo del escenario o, para otro NIT, con datos estables a partir de su hash. */
async function responder<T>(fuente: string, nit: string, generar: () => T): Promise<Resultado<T>> {
  await esperar(fuente + nit)
  const escenario = escenarioDe(nit)
  return { ok: true, data: escenario ? leer<T>(fuente, escenario) : generar() }
}

const CIIUS = ['4711', '2511', '5611', '4111', '0111', '4669', '7020']

export const simulados: Servicios = {
  async rues(nit, cedula) {
    const semilla = (campo: string) => azar(`${campo}${nit}`)
    const hoy = fechaISO(new Date())
    const respuesta = await responder<FilaRues>('rues', nit, () => ({
      numero_identificacion: nit,
      razon_social: `EMPRESA DE DEMOSTRACIÓN ${nit.slice(-4)} S.A.S.`,
      camara_comercio: 'MEDELLIN PARA ANTIOQUIA',
      organizacion_juridica: 'SOCIEDAD POR ACCIONES SIMPLIFICADA',
      matricula: `21-${nit.slice(-6)}-12`,
      estado_matricula: 'ACTIVA',
      mock_meses_matricula: 14 + Math.floor(semilla('edad') * 130),
      ultimo_ano_renovado: hoy.slice(0, 4),
      cod_ciiu_act_econ_pri: CIIUS[Math.floor(semilla('ciiu') * CIIUS.length)] ?? '4711',
      num_identificacion_representante_legal: cedula,
      representante_legal: 'REPRESENTANTE DE DEMOSTRACIÓN',
    }))
    if (!respuesta.ok) return respuesta
    const fila = respuesta.data
    if (fila.mock_meses_matricula !== undefined) {
      fila.fecha_matricula = sumarMeses(hoy, -fila.mock_meses_matricula).replaceAll('-', '')
    }
    return { ok: true, data: aRegistro(fila, cedula) }
  },

  async divipola() {
    await esperar('divipola')
    return { ok: true, data: leer<Municipio[]>('divipola', 'respaldo') }
  },

  centrales: (nit) =>
    responder('centrales', nit, () => {
      const enMora = azar(`mora${nit}`) < 0.1 ? 1 : 0
      return {
        consulta_id: `CNS-${nit.slice(-6)}`,
        calificacion: 640 + Math.floor(azar(`calificacion${nit}`) * 191),
        moras_activas: enMora,
        moras_12_meses: enMora,
        obligaciones_vigentes: 1 + Math.floor(azar(`obligaciones${nit}`) * 4),
        cuotas_mensuales: 0,
      }
    }),

  listas: (nit) =>
    responder('listas', nit, () => ({
      consultadas: ['ONU', 'OFAC', 'Procuraduría', 'Contraloría'],
      coincidencias: [],
    })),

  dianRut: (nit) =>
    responder('dian-rut', nit, () => ({
      estado: 'ACTIVO',
      responsable_iva: true,
      facturador_electronico: true,
    })),

  facturacion: (nit, ventasDeclaradas) =>
    responder('facturacion', nit, () => ({
      meses_con_facturacion: 12 + Math.floor(azar(`facturacion${nit}`) * 49),
      facturado_12_meses: Math.round(ventasDeclaradas * (0.9 + azar(`ventas${nit}`) * 0.15)),
      dias_promedio_cobro: 15 + Math.floor(azar(`cobro${nit}`) * 70),
      concentracion_top3_clientes: 0.2 + Math.round(azar(`clientes${nit}`) * 50) / 100,
    })),

  identidad: (nit) =>
    responder('identidad', nit, () => ({
      documento_legible: true,
      prueba_de_vida: 'APROBADA',
      coincidencia_rostro: 0.95,
      registraduria: 'VIGENTE',
    })),

  otp: (nit) =>
    responder('otp', nit, () => ({
      enviado_a: 'c••••@e••••.com',
      canal: 'correo_registrado_camara',
      expira_en_segundos: 300,
    })),

  fng: (nit) =>
    responder('fng', nit, () => ({ elegible: true, cobertura: 0.5, comision_anual: 0.0199 })),

  async titularidadCuenta(nit, razonSocial, nitTitular) {
    const respuesta = await responder('titularidad-cuenta', nit, () => ({
      coincide: true,
      titular: razonSocial,
      nit_titular: nit,
    }))
    if (respuesta.ok) respuesta.data.coincide = nitTitular === nit
    return respuesta
  },

  desembolso: (nit) =>
    responder('desembolso', nit, () => ({ estado: 'EXITOSO', referencia: `DSB-${nit.slice(-6)}` })),
}
