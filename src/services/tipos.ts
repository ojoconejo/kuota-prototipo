import type { Sector } from '../motor/configuracion'

export type CodigoError = 'TIEMPO_AGOTADO' | 'NO_DISPONIBLE' | 'RESPUESTA_INVALIDA'
export type Resultado<T> =
  { ok: true; data: T } | { ok: false; error: { code: CodigoError; message: string } }

export type TipoCambio = 'representante_legal' | 'direccion' | 'correo'

/** El número del representante nunca sale del adaptador: solo si coincide o no. */
export interface RegistroEmpresa {
  razonSocial: string
  organizacion: string
  camara: string
  matricula: string
  activa: boolean
  ultimoAnoRenovado: number
  fechaMatricula: string
  ciiu: string
  sector: Sector
  representante: string
  cedulaCoincide: boolean
  cambioReciente: { tipo: TipoCambio; haceDias: number } | null
  limiteFacultades: number | null
  /** Código DANE. El RUES abierto no lo trae. */
  municipio: string | null
}

export interface Centrales {
  consulta_id: string
  calificacion: number
  moras_activas: number
  moras_12_meses: number
  obligaciones_vigentes: number
  cuotas_mensuales: number
}
export interface Listas {
  consultadas: string[]
  coincidencias: string[]
}
export interface DianRut {
  estado: string
  responsable_iva: boolean
  facturador_electronico: boolean
}
export interface Facturacion {
  meses_con_facturacion: number
  facturado_12_meses: number
  dias_promedio_cobro: number
  concentracion_top3_clientes: number
}
export interface Identidad {
  documento_legible: boolean
  prueba_de_vida: string
  coincidencia_rostro: number
  registraduria: string
}
export interface Otp {
  enviado_a: string
  canal: string
  expira_en_segundos: number
}
export interface Fng {
  elegible: boolean
  cobertura: number
  comision_anual: number
}
export interface Titularidad {
  coincide: boolean
  titular: string
  nit_titular: string
}
export interface Desembolso {
  estado: string
  referencia: string
}
export interface Municipio {
  cod_dpto: string
  dpto: string
  cod_mpio: string
  nom_mpio: string
}

/** Cada fuente, con la misma forma en su adaptador real y en el simulado. */
export interface Servicios {
  /** `data: null` si la empresa no aparece. */
  rues(nit: string, cedula: string): Promise<Resultado<RegistroEmpresa | null>>
  divipola(): Promise<Resultado<Municipio[]>>
  centrales(nit: string): Promise<Resultado<Centrales>>
  listas(nit: string): Promise<Resultado<Listas>>
  dianRut(nit: string): Promise<Resultado<DianRut>>
  facturacion(nit: string, ventasDeclaradas: number): Promise<Resultado<Facturacion>>
  identidad(nit: string): Promise<Resultado<Identidad>>
  otp(nit: string): Promise<Resultado<Otp>>
  fng(nit: string): Promise<Resultado<Fng>>
  titularidadCuenta(
    nit: string,
    razonSocial: string,
    nitTitular: string,
  ): Promise<Resultado<Titularidad>>
  desembolso(nit: string): Promise<Resultado<Desembolso>>
}

export const fallo = (code: CodigoError, message: string) =>
  ({ ok: false, error: { code, message } }) as const
