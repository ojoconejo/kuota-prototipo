import { describe, expect, it } from 'vitest'
import { cuota, montoPorCuota, planDePagos, primeraCuota } from './calculo'
import { configuracionInicial, techoTasa, type Configuracion } from './configuracion'
import { decidir, tamanoEmpresa, tasaDelPerfil, type Consultado, type Declarado } from './decidir'

const HOY = '2026-12-20'
const M = 1_000_000

const declarado: Declarado = {
  nit: '900111111',
  digito: '0',
  montoPedido: 120 * M,
  plazo: 24,
  ventasAnuales: 1_500 * M,
  cuotasActuales: 0,
  conFng: false,
  garantiaReal: false,
  intentosPrevios: 0,
}

const registro: NonNullable<Consultado['registro']> = {
  activa: true,
  ultimoAnoRenovado: 2026,
  fechaMatricula: '2020-02-14',
  cedulaCoincide: true,
  diasDesdeCambio: null,
  limiteFacultades: null,
  sector: 'comercio',
}

const consultado: Consultado = {
  registro,
  coincidenciasListas: 0,
  calificacion: 790,
  morasActivas: 0,
  moras12Meses: 0,
  cuotasReportadas: 0,
  mesesFacturacion: 48,
}

interface Cambios {
  d?: Partial<Declarado>
  c?: Partial<Omit<Consultado, 'registro'>>
  r?: Partial<typeof registro>
  config?: Configuracion
  hoy?: string
}
const evaluar = ({ d, c, r, config = configuracionInicial, hoy = HOY }: Cambios = {}) =>
  decidir(
    { ...declarado, ...d },
    { ...consultado, ...c, registro: { ...registro, ...r } },
    config,
    hoy,
  )

describe('cálculo de cuota', () => {
  it('cuota de $14,2 millones a 24 meses y 24% E.A. paga unos $275 millones', () => {
    const monto = montoPorCuota(14.2 * M, 0.24, 24)
    expect(Math.abs(monto - 275 * M)).toBeLessThan(M)
    expect(cuota(monto, 0.24, 24)).toBeCloseTo(14.2 * M, 2)
  })

  it('el plan de pagos cierra en cero y suma lo que dice', () => {
    const plan = planDePagos({
      monto: 120 * M,
      tasaEA: 0.208,
      meses: 24,
      primeraCuota: '2027-01-31',
      seguroMensual: 0.0004,
      comisionFng: 0.0199,
    })
    expect(plan.filas).toHaveLength(24)
    expect(plan.filas.at(-1)?.saldo).toBe(0)
    expect(plan.filas.reduce((suma, fila) => suma + fila.capital, 0)).toBe(120 * M)
    expect(plan.total).toBe(120 * M + plan.intereses + plan.seguro + plan.fng)
    expect(plan.filas[1]?.fecha).toBe('2027-02-28')
  })

  it('la primera cuota llega al menos un mes después', () => {
    expect(primeraCuota('2026-12-20', 15)).toBe('2027-02-15')
    expect(primeraCuota('2026-12-20', 20)).toBe('2027-01-20')
  })
})

describe('reglas', () => {
  it.each([
    ['dígito errado', { d: { digito: '9' } }, 'R06'],
    ['matrícula inactiva', { r: { activa: false } }, 'R05'],
    ['matrícula sin renovar', { r: { ultimoAnoRenovado: 2024 } }, 'R05'],
    ['cédula distinta', { r: { cedulaCoincide: false } }, 'R06'],
    ['cambio hace 90 días', { r: { diasDesdeCambio: 90 } }, 'R07'],
    ['quinto intento ya usado', { d: { intentosPrevios: 5 } }, 'R06'],
  ] as const)('no valida por %s', (_caso, cambios, codigo) => {
    expect(evaluar(cambios)).toMatchObject({ salida: 'no_validado', codigos: [codigo], monto: 0 })
  })

  it('una empresa que no aparece en el registro no se valida', () => {
    const decision = decidir(
      declarado,
      { ...consultado, registro: null },
      configuracionInicial,
      HOY,
    )
    expect(decision).toMatchObject({ salida: 'no_validado', codigos: ['R05'] })
  })

  it('un cambio de hace 91 días ya no cuenta como reciente', () => {
    expect(evaluar({ r: { diasDesdeCambio: 91 } }).salida).toBe('preaprobado')
  })

  it.each([
    ['listas', { c: { coincidenciasListas: 1 } }, 'R03', '2027-03-20'],
    ['mora activa', { c: { morasActivas: 1 } }, 'R02', '2027-03-20'],
    ['11 meses de matrícula', { r: { fechaMatricula: '2025-12-21' } }, 'R01', '2026-12-21'],
    ['cobertura menor a 1,1', { d: { cuotasActuales: 9.5 * M } }, 'R04', '2027-03-20'],
    ['cobertura entre 1,1 y 1,3', { d: { cuotasActuales: 8 * M } }, 'R04', '2027-03-20'],
  ] as const)('no por ahora: %s', (_caso, cambios, codigo, volverDesde) => {
    expect(evaluar(cambios)).toMatchObject({
      salida: 'no_por_ahora',
      codigos: [codigo],
      monto: 0,
      volverDesde,
    })
  })

  it('usa las cuotas de la central si son mayores que las declaradas', () => {
    expect(evaluar({ c: { cuotasReportadas: 9.5 * M } }).codigos).toEqual(['R04'])
  })

  it('una calificación alta sin 3 años de matrícula entra en Estándar, a su mejor tasa', () => {
    const decision = evaluar({ r: { fechaMatricula: '2024-06-01' } })
    expect(decision).toMatchObject({ perfilId: 'estandar', salida: 'preaprobado' })
    expect(decision.tasaEA).toBeCloseTo(0.21)
  })

  it('una calificación baja con historia va con asesor, no a un rechazo', () => {
    expect(evaluar({ c: { calificacion: 640 } })).toMatchObject({
      perfilId: 'construccion',
      salida: 'asesor',
      codigos: ['R11'],
    })
  })

  it('el umbral del asesor es estricto', () => {
    const grande = { ventasAnuales: 20_000 * M }
    expect(evaluar({ d: { ...grande, montoPedido: 300 * M } }).salida).toBe('preaprobado')
    expect(evaluar({ d: { ...grande, montoPedido: 301 * M } })).toMatchObject({
      salida: 'asesor',
      codigos: ['R08'],
    })
  })

  it('redondear a millones no convierte un sí en contraoferta', () => {
    expect(evaluar({ d: { montoPedido: 10.9 * M } })).toMatchObject({
      salida: 'preaprobado',
      monto: 10 * M,
    })
  })

  it('la garantía del FNG permite un monto mayor', () => {
    const pide = { montoPedido: 280 * M, cuotasActuales: 2 * M }
    const sin = evaluar({ d: pide })
    const con = evaluar({ d: { ...pide, conFng: true } })
    expect(con.monto).toBeGreaterThan(sin.monto)
  })

  it('con la usura vencida no se emite ninguna oferta', () => {
    expect(evaluar({ hoy: '2026-12-31' }).salida).toBe('preaprobado')
    expect(evaluar({ hoy: '2027-01-01' })).toMatchObject({ salida: 'asesor', codigos: ['R12'] })
  })

  it('ninguna tasa pasa el techo ni baja del piso', () => {
    const { tasas, perfiles } = configuracionInicial
    const extremos = { ...tasas, usura: 0.2 }
    for (const perfil of perfiles) {
      for (const calificacion of [0, 150, 640, 700, 779, 780, 950, 1200]) {
        expect(tasaDelPerfil(perfil, calificacion, tasas)).toBeLessThanOrEqual(techoTasa(tasas))
        expect(tasaDelPerfil(perfil, calificacion, tasas)).toBeGreaterThanOrEqual(tasas.piso)
        expect(tasaDelPerfil(perfil, calificacion, extremos)).toBeLessThanOrEqual(0.195)
      }
    }
  })

  it('clasifica el tamaño según el Decreto 957', () => {
    expect(tamanoEmpresa(1_500 * M, 'comercio')).toBe('micro')
    expect(tamanoEmpresa(2_400 * M, 'manufactura')).toBe('pequena')
    expect(tamanoEmpresa(10_000 * M, 'servicios')).toBe('mediana')
    expect(tamanoEmpresa(100_000 * M, 'construccion')).toBe('grande')
  })
})
