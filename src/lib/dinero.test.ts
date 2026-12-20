import { describe, expect, it } from 'vitest'
import { formatoFrase, formatoHablado, formatoPesos } from './dinero'

// Intl separa el signo con un espacio de no separación.
const limpio = (texto: string) => texto.replace(/\s/g, ' ')

describe('formato de dinero', () => {
  it('usa el formato colombiano', () => {
    expect(limpio(formatoPesos(275_000_000))).toBe('$ 275.000.000')
    expect(limpio(formatoPesos(5_714_285.6))).toBe('$ 5.714.286')
  })

  it('abrevia los millones cerrados dentro de una frase', () => {
    expect(formatoFrase(120_000_000)).toBe('$120 millones')
    expect(formatoFrase(1_000_000_000)).toBe('$1.000 millones')
    expect(limpio(formatoFrase(5_714_286))).toBe('$ 5.714.286')
  })

  it('se lee completo en lectores de pantalla', () => {
    expect(formatoHablado(120_000_000)).toBe('120 millones de pesos')
    expect(formatoHablado(1_000_000)).toBe('1 millón de pesos')
    expect(formatoHablado(5_714_286)).toBe('5.714.286 pesos')
    expect(formatoHablado(0)).toBe('0 pesos')
  })
})
