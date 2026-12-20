/** Todo lo que el administrador puede cambiar. El motor solo lo recibe. */

export type Sector = 'comercio' | 'manufactura' | 'servicios' | 'construccion' | 'agro'
export type Canal = 'autogestion' | 'asistido'

export interface PerfilPrestamo {
  id: string
  nombre: string
  activo: boolean
  mesesMatriculaMin: number
  calificacionMin: number
  /** No limita la entrada: cierra el rango con el que se interpola la tasa. */
  calificacionMax: number
  /** null: no se mira. */
  moras12MesesMax: number | null
  /** Se confirma con los estados financieros, durante el estudio. */
  endeudamientoMax: number | null
  coberturaMin: number
  mesesFacturacionMin: number
  topeVentas: number
  plazoMin: number
  plazoMax: number
  tasaMin: number
  tasaMax: number
  canal: Canal
  exigeFng: boolean
}

export interface Configuracion {
  perfiles: PerfilPrestamo[]
  tasas: {
    usura: number
    vigenciaDesde: string
    vigenciaHasta: string
    ibc: number
    margen: number
    piso: number
  }
  reglas: {
    umbralAsesor: number
    montoMin: number
    montoMax: number
    coberturaMin: number
    /** Con la garantía del FNG se acepta una cobertura un poco menor. */
    coberturaMinFng: number
    coberturaExclusion: number
    cuotaSobreIngresosMax: number
    mesesMatriculaMin: number
    diasCambioReciente: number
    intentosMax: number
    mesesParaVolver: number
    comisionFng: number
    seguroMensual: number
    margenes: Record<Sector, number>
  }
}

export const configuracionInicial: Configuracion = {
  perfiles: [
    {
      id: 'preferente',
      nombre: 'Preferente',
      activo: true,
      mesesMatriculaMin: 36,
      calificacionMin: 780,
      calificacionMax: 950,
      moras12MesesMax: 0,
      endeudamientoMax: 0.6,
      coberturaMin: 1.5,
      mesesFacturacionMin: 0,
      topeVentas: 0.25,
      plazoMin: 6,
      plazoMax: 36,
      tasaMin: 0.18,
      tasaMax: 0.21,
      canal: 'autogestion',
      exigeFng: false,
    },
    {
      id: 'estandar',
      nombre: 'Estándar',
      activo: true,
      mesesMatriculaMin: 24,
      calificacionMin: 680,
      calificacionMax: 779,
      moras12MesesMax: null,
      endeudamientoMax: 0.7,
      coberturaMin: 1.3,
      mesesFacturacionMin: 0,
      topeVentas: 0.15,
      plazoMin: 6,
      plazoMax: 24,
      tasaMin: 0.21,
      tasaMax: 0.25,
      canal: 'autogestion',
      exigeFng: false,
    },
    {
      id: 'construccion',
      nombre: 'En construcción',
      activo: true,
      mesesMatriculaMin: 12,
      calificacionMin: 150,
      calificacionMax: 779,
      moras12MesesMax: null,
      endeudamientoMax: null,
      coberturaMin: 1.3,
      mesesFacturacionMin: 12,
      topeVentas: 0.1,
      plazoMin: 3,
      plazoMax: 18,
      tasaMin: 0.25,
      tasaMax: 0.28,
      canal: 'asistido',
      exigeFng: true,
    },
  ],
  tasas: {
    usura: 0.2927,
    vigenciaDesde: '2026-12-01',
    vigenciaHasta: '2026-12-31',
    ibc: 0.1951,
    margen: 0.005,
    piso: 0.17,
  },
  reglas: {
    umbralAsesor: 300_000_000,
    montoMin: 10_000_000,
    montoMax: 1_000_000_000,
    coberturaMin: 1.3,
    coberturaMinFng: 1.2,
    coberturaExclusion: 1.1,
    cuotaSobreIngresosMax: 0.4,
    mesesMatriculaMin: 12,
    diasCambioReciente: 90,
    intentosMax: 5,
    mesesParaVolver: 3,
    comisionFng: 0.0199,
    seguroMensual: 0.0004,
    margenes: { comercio: 0.08, manufactura: 0.1, servicios: 0.12, construccion: 0.09, agro: 0.09 },
  },
}

export const techoTasa = ({ usura, margen }: Configuracion['tasas']) => usura - margen

/** Fuera de la vigencia de la usura no se pueden emitir ofertas. */
export const usuraVigente = (
  { vigenciaDesde, vigenciaHasta }: Configuracion['tasas'],
  hoy: string,
) => vigenciaDesde <= hoy && hoy <= vigenciaHasta
