import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ajustes, servicios } from '.'
import { elegirFila } from './registro'
import { simularLatencia } from './simulados'

const fila = {
  numero_identificacion: '800999111',
  razon_social: 'EMPRESA REAL DE PRUEBA',
  codigo_categoria_matricula: '01',
  estado_matricula: 'ACTIVA',
  fecha_matricula: '20150310',
  ultimo_ano_renovado: '2026',
  cod_ciiu_act_econ_pri: '4711',
  num_identificacion_representante_legal: '1020304050',
}
const responde = (cuerpo: unknown) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(Response.json(cuerpo))),
  )

beforeEach(() => {
  simularLatencia(false)
  ajustes.modo = 'hybrid'
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  simularLatencia(true)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('RUES', () => {
  it('compara la cédula y nunca devuelve el número del representante', async () => {
    responde([fila])
    const coincide = await servicios.rues('800999111', '1.020.304.050')
    const distinta = await servicios.rues('800999111', '99')
    expect(coincide).toMatchObject({ ok: true, data: { cedulaCoincide: true, sector: 'comercio' } })
    expect(distinta).toMatchObject({ ok: true, data: { cedulaCoincide: false } })
    expect(JSON.stringify([coincide, distinta])).not.toContain('1020304050')
  })

  it('sin representante registrado no da por buena ninguna cédula', async () => {
    responde([{ ...fila, num_identificacion_representante_legal: undefined }])
    expect(await servicios.rues('800999111', '')).toMatchObject({ data: { cedulaCoincide: false } })
  })

  it('una empresa que no aparece devuelve null, no datos simulados', async () => {
    responde([])
    expect(await servicios.rues('800999111', '1')).toEqual({ ok: true, data: null })
  })

  it('si la API falla usa el simulado y solo avisa en consola', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('sin red'))),
    )
    const respuesta = await servicios.rues('800999111', '1020304050')
    expect(respuesta).toMatchObject({ ok: true, data: { activa: true } })
    expect(console.warn).toHaveBeenCalledOnce()
    expect(vi.mocked(console.warn).mock.calls.join()).not.toContain('1020304050')
  })

  it('en modo simulado no sale a la red', async () => {
    responde([])
    ajustes.modo = 'mock'
    await servicios.rues('800999111', '1')
    await servicios.divipola()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('prefiere la matrícula principal activa y, si no hay, la más reciente', () => {
    const vieja = { estado_matricula: 'CANCELADA', fecha_actualizacion: '1900/01/01' }
    const nueva = { estado_matricula: 'CANCELADA', fecha_actualizacion: '2025/01/01' }
    expect(elegirFila([vieja, nueva, fila])).toBe(fila)
    expect(elegirFila([vieja, nueva])).toBe(nueva)
    expect(elegirFila([])).toBeNull()
  })
})

it('un NIT cualquiera siempre recibe los mismos datos simulados', async () => {
  const [a, b] = [await servicios.centrales('800123456'), await servicios.centrales('800123456')]
  expect(a).toEqual(b)
  if (a.ok) {
    expect(a.data.calificacion).toBeGreaterThanOrEqual(640)
    expect(a.data.calificacion).toBeLessThanOrEqual(830)
  }
})
