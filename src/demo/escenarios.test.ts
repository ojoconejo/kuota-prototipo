import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ajustes } from '../services'
import { pantallas, rutaPermitida, vecina } from '../solicitud/pantallas'
import { completarHasta, escenarios, expedienteDe } from './escenarios'

const de = (id: string) => expedienteDe(escenarios.find((escenario) => escenario.id === id)!)
const M = 1_000_000

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-21T11:00:00-05:00'), toFake: ['Date'] })
  ajustes.modo = 'hybrid'
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('un escenario nunca sale a la red'))),
  )
})
afterEach(() => {
  expect(fetch).not.toHaveBeenCalled()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('los 7 escenarios llegan a su salida', () => {
  it.each([
    ['preaprobado', { salida: 'preaprobado', monto: 120 * M, perfilId: 'preferente', codigos: [] }],
    [
      'contraoferta',
      { salida: 'contraoferta', monto: 182 * M, perfilId: 'estandar', codigos: ['R10'] },
    ],
    ['asesor', { salida: 'asesor', codigos: ['R08'] }],
    ['no-por-ahora', { salida: 'no_por_ahora', codigos: ['R02'], volverDesde: '2027-03-21' }],
    ['no-validado', { salida: 'no_validado', codigos: ['R06', 'R07'] }],
    ['reciente', { salida: 'no_por_ahora', codigos: ['R01'], volverDesde: '2027-04-21' }],
    [
      'facultades',
      { salida: 'preaprobado', monto: 200 * M, excedeFacultades: true, codigos: ['R09'] },
    ],
  ])('%s', async (id, esperado) => {
    const { decision } = await completarHasta(de(id), 'resultado')
    expect(decision).toMatchObject(esperado)
  })

  it('el asesor se compromete con una fecha hábil', async () => {
    const { limiteContacto } = await completarHasta(de('asesor'), 'resultado')
    expect(limiteContacto).toBe('2026-12-22T16:00:00.000Z')
  })
})

describe('navegación del flujo', () => {
  it('no deja saltarse pasos', async () => {
    const expediente = de('preaprobado')
    expect(rutaPermitida(expediente, 'oferta')).toBe('autorizacion')
    const conCupo = await completarHasta(expediente, 'resultado')
    expect(rutaPermitida(conCupo, 'documentos')).toBe('identidad')
  })

  it('un "no por ahora" termina en el resultado', async () => {
    const expediente = await completarHasta(de('no-por-ahora'), 'desembolso')
    expect(rutaPermitida(expediente, 'desembolso')).toBe('resultado')
  })

  it.each(['preaprobado', 'contraoferta', 'asesor', 'facultades'])(
    '%s puede llegar a cualquier pantalla',
    async (id) => {
      for (const { ruta } of pantallas) {
        expect(rutaPermitida(await completarHasta(de(id), ruta), ruta)).toBe(ruta)
      }
    },
  )

  it('pide el acta solo cuando el monto supera las facultades', async () => {
    const sinLimite = await completarHasta(de('preaprobado'), 'identidad')
    const conLimite = await completarHasta(de('facultades'), 'identidad')
    expect(vecina(sinLimite, 'identidad', 1)).toBe('datos')
    expect(vecina(conLimite, 'identidad', 1)).toBe('facultades')
    expect(
      rutaPermitida(
        { ...conLimite, identidad: { ...conLimite.identidad, verificada: true } },
        'datos',
      ),
    ).toBe('facultades')
  })

  it('antes de verificar la identidad no se guarda nada de lo encontrado', async () => {
    const texto = JSON.stringify(await completarHasta(de('facultades'), 'identidad'))
    expect(texto).not.toMatch(/CONSTRUCTORA|CALI|21-777777-12/)
  })
})
