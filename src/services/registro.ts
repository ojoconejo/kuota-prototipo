import { soloDigitos } from '../lib/nit'
import type { Sector } from '../motor/configuracion'
import type { RegistroEmpresa, TipoCambio } from './tipos'

/** Campos del dataset c82u-588k que se usan. Los `mock_` solo existen en los escenarios. */
export interface FilaRues {
  numero_identificacion?: string
  razon_social?: string
  camara_comercio?: string
  organizacion_juridica?: string
  matricula?: string
  codigo_categoria_matricula?: string
  estado_matricula?: string
  fecha_matricula?: string
  ultimo_ano_renovado?: string
  cod_ciiu_act_econ_pri?: string
  num_identificacion_representante_legal?: string
  representante_legal?: string
  fecha_actualizacion?: string
  mock_municipio?: string
  mock_meses_matricula?: number
  mock_cambios_registro_ultimos_90_dias?: { tipo: string; hace_dias: number }[]
  mock_limite_facultades?: number | null
}

/** Sector según la división CIIU (dos primeros dígitos). */
export function sectorDeCiiu(ciiu: string): Sector {
  const division = Number(ciiu.slice(0, 2))
  if (division >= 1 && division <= 3) return 'agro'
  if (division >= 5 && division <= 33) return 'manufactura'
  if (division >= 41 && division <= 43) return 'construccion'
  if (division >= 45 && division <= 47) return 'comercio'
  return 'servicios'
}

/** Una empresa puede tener una fila por cámara: sirve la principal activa; si no, la más reciente. */
export function elegirFila(filas: FilaRues[]) {
  const principal = filas.find(
    (fila) => fila.codigo_categoria_matricula === '01' && fila.estado_matricula === 'ACTIVA',
  )
  const porFecha = [...filas].sort((a, b) =>
    (b.fecha_actualizacion ?? '').localeCompare(a.fecha_actualizacion ?? ''),
  )
  return principal ?? porFecha[0] ?? null
}

/** Aquí muere el número del representante: se compara y no se copia. */
export function aRegistro(fila: FilaRues, cedula: string): RegistroEmpresa {
  const fecha = (fila.fecha_matricula ?? '').padEnd(8, '0')
  const ciiu = fila.cod_ciiu_act_econ_pri ?? ''
  // Una persona natural no tiene representante: responde con su propio número.
  const responsable = soloDigitos(
    fila.num_identificacion_representante_legal ??
      (/PERSONA NATURAL/i.test(fila.organizacion_juridica ?? '')
        ? fila.numero_identificacion
        : '') ??
      '',
  )
  const cambio = fila.mock_cambios_registro_ultimos_90_dias?.[0]
  return {
    razonSocial: fila.razon_social ?? '',
    organizacion: fila.organizacion_juridica ?? '',
    camara: fila.camara_comercio ?? '',
    matricula: fila.matricula ?? '',
    activa: fila.estado_matricula === 'ACTIVA',
    ultimoAnoRenovado: Number(fila.ultimo_ano_renovado) || 0,
    fechaMatricula: `${fecha.slice(0, 4)}-${fecha.slice(4, 6)}-${fecha.slice(6, 8)}`,
    ciiu,
    sector: sectorDeCiiu(ciiu),
    representante: fila.representante_legal ?? '',
    cedulaCoincide:
      responsable !== '' && Number(responsable) === Number(soloDigitos(cedula) || Number.NaN),
    cambioReciente: cambio ? { tipo: cambio.tipo as TipoCambio, haceDias: cambio.hace_dias } : null,
    limiteFacultades: fila.mock_limite_facultades ?? null,
    municipio: fila.mock_municipio ?? null,
  }
}
