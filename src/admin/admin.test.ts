import { describe, expect, it } from 'vitest'
import { configuracionInicial, techoTasa } from '../motor/configuracion'
import { cambiosEntre, problemasDe } from './cambios'
import { cambiaron, simularImpacto } from './impacto'

const HOY = '2026-12-21'
const base = configuracionInicial
const conTasas = (cambio: Partial<typeof base.tasas>) => ({
  ...base,
  tasas: { ...base.tasas, ...cambio },
})

describe('administrador', () => {
  it('nombra cada cambio y no inventa ninguno', () => {
    expect(cambiosEntre(base, base)).toEqual([])
    expect(cambiosEntre(base, conTasas({ usura: 0.26 }))).toEqual([
      { campo: 'Usura vigente', antes: '29,27%', despues: '26%' },
    ])
  })

  it('nombra perfiles eliminados y un orden nuevo', () => {
    const [primero, ...resto] = base.perfiles
    expect(cambiosEntre(base, { ...base, perfiles: resto })).toContainEqual(
      expect.objectContaining({ campo: 'Perfil eliminado', antes: primero!.nombre }),
    )
    const invertidos = { ...base, perfiles: base.perfiles.toReversed() }
    expect(cambiosEntre(base, invertidos).map(({ campo }) => campo)).toEqual([
      'Orden de los perfiles',
    ])
  })

  it('rechaza configuraciones imposibles y acepta una usura menor', () => {
    expect(problemasDe(base)).toEqual([])
    expect(problemasDe(conTasas({ usura: 0.24 }))).toEqual([])
    expect(problemasDe(conTasas({ usura: 0.1 }))).toHaveLength(1)
    expect(problemasDe(conTasas({ margen: Number.NaN }))).toHaveLength(1)
    const perfiles = base.perfiles.map((p) => ({ ...p, plazoMin: 99 }))
    expect(problemasDe({ ...base, perfiles }).length).toBeGreaterThan(0)
  })

  it('la simulación de impacto es estable y respeta la usura nueva', async () => {
    const iguales = await simularImpacto(base, base, HOY)
    expect(iguales).toHaveLength(57)
    expect(iguales.filter((caso) => Object.values(cambiaron).some((f) => f(caso)))).toEqual([])
    // Las sintéticas no son todas el mismo caso.
    expect(new Set(iguales.map(({ antes }) => antes.salida)).size).toBeGreaterThan(3)

    const nueva = conTasas({ usura: 0.22 })
    const casos = await simularImpacto(base, nueva, HOY)
    expect(casos.filter(cambiaron.tasa).length).toBeGreaterThan(0)
    for (const { despues } of casos.filter((caso) => caso.despues.monto > 0)) {
      expect(despues.tasaEA).toBeLessThanOrEqual(techoTasa(nueva.tasas) + 1e-12)
    }
  })

  it('con la usura vencida nadie recibe oferta', async () => {
    const casos = await simularImpacto(base, conTasas({ vigenciaHasta: '2026-12-01' }), HOY)
    const ofertas = casos.filter(({ despues }) =>
      ['preaprobado', 'contraoferta'].includes(despues.salida),
    )
    expect(ofertas).toEqual([])
  })
})
