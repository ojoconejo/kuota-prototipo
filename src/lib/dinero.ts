const pesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})
const numero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0, useGrouping: 'always' })

const MILLON = 1_000_000

function enMillones(monto: number) {
  const millones = monto / MILLON
  return `${numero.format(millones)} ${millones === 1 ? 'millón' : 'millones'}`
}

const esMillonCerrado = (monto: number) => monto !== 0 && monto % MILLON === 0

/** $ 120.000.000 */
export const formatoPesos = (monto: number) => pesos.format(monto)

/** Dentro de una frase: $120 millones. Si no es un millón cerrado, la cifra completa. */
export const formatoFrase = (monto: number) =>
  esMillonCerrado(monto) ? `$${enMillones(monto)}` : formatoPesos(monto)

/** Para lectores de pantalla: 120 millones de pesos. */
export const formatoHablado = (monto: number) =>
  esMillonCerrado(monto) ? `${enMillones(monto)} de pesos` : `${numero.format(monto)} pesos`

const porcentaje = new Intl.NumberFormat('es-CO', { style: 'percent', maximumFractionDigits: 2 })

/** 0.2877 → 28,77% (sin el espacio que agrega Intl). */
export const formatoPorcentaje = (valor: number) => porcentaje.format(valor).replace(/\s/g, '')
