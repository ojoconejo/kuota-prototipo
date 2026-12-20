import { describe, expect, it } from 'vitest'
import { fechaCompromiso, festivos, mesesEntre, sumarDiasHabiles, sumarMeses } from './calendario'
import { digitoVerificacion, nitCompleto } from './nit'

const bogota = (texto: string) => new Date(`${texto}:00-05:00`)

describe('festivos y días hábiles', () => {
  it('calcula los festivos de 2026', () => {
    expect([...festivos(2026)].sort().map((dia) => dia.slice(5))).toEqual([
      ...['01-01', '01-12', '03-23', '04-02', '04-03', '05-01', '05-18', '06-08', '06-15'],
      ...['06-29', '07-20', '08-07', '08-17', '10-12', '11-02', '11-16', '12-08', '12-25'],
    ])
  })

  it.each([
    ['entre semana conserva la hora', '2026-12-21T11:00', '2026-12-22T11:00'],
    ['salta el festivo y el fin de semana', '2026-12-24T10:00', '2026-12-28T10:00'],
    ['el domingo cuenta desde el lunes a las 8', '2026-12-20T10:00', '2026-12-22T08:00'],
    ['después del cierre cuenta desde el día siguiente', '2026-12-21T17:30', '2026-12-23T08:00'],
    ['antes de abrir cuenta desde la apertura', '2026-12-21T06:00', '2026-12-22T08:00'],
    ['cerca de medianoche usa la fecha de Bogotá', '2026-12-21T23:30', '2026-12-23T08:00'],
  ])('%s', (_caso, desde, hasta) => {
    expect(sumarDiasHabiles(bogota(desde), 1)).toEqual(bogota(hasta))
  })

  it('escribe el compromiso con día y hora', () => {
    expect(fechaCompromiso(bogota('2026-12-22T11:00')).replace(/\s/g, ' ')).toBe(
      'martes 22 de diciembre a las 11:00 a. m.',
    )
  })

  it('cuenta y suma meses', () => {
    expect(mesesEntre('2025-12-21', '2026-12-20')).toBe(11)
    expect(mesesEntre('2025-12-20', '2026-12-20')).toBe(12)
    expect(sumarMeses('2026-11-30', 3)).toBe('2027-02-28')
    expect(sumarMeses('2026-04-20', 12)).toBe('2027-04-20')
  })
})

describe('NIT', () => {
  it.each([
    ['890903938', '8'],
    ['900111111', '0'],
    ['900222222', '6'],
    ['900333333', '1'],
    ['900444444', '7'],
    ['900555555', '2'],
    ['900666666', '8'],
    ['900777777', '3'],
  ])('dígito de verificación de %s', (nit, digito) => {
    expect(digitoVerificacion(nit)).toBe(digito)
  })

  it('lo escribe con puntos y guion', () => {
    expect(nitCompleto('900111111')).toBe('900.111.111-0')
  })
})
