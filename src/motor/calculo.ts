import { sumarMeses } from '../lib/calendario'

export const tasaMensual = (tasaEA: number) => (1 + tasaEA) ** (1 / 12) - 1

export function cuota(monto: number, tasaEA: number, meses: number) {
  const i = tasaMensual(tasaEA)
  return i === 0 ? monto / meses : (monto * i) / (1 - (1 + i) ** -meses)
}

/** Monto que se paga con una cuota dada: el inverso de `cuota`. */
export function montoPorCuota(valorCuota: number, tasaEA: number, meses: number) {
  const i = tasaMensual(tasaEA)
  return i === 0 ? valorCuota * meses : (valorCuota * (1 - (1 + i) ** -meses)) / i
}

export const redondearAMillon = (monto: number) => Math.floor(monto / 1_000_000) * 1_000_000

export interface FilaPlan {
  numero: number
  fecha: string
  interes: number
  capital: number
  seguro: number
  fng: number
  total: number
  saldo: number
}

interface CondicionesPlan {
  monto: number
  tasaEA: number
  meses: number
  primeraCuota: string
  seguroMensual: number
  /** Comisión anual del FNG sobre el saldo con el que empieza cada año; 0 si no aplica. */
  comisionFng: number
}

/** Cuota fija de capital e intereses, más seguro y comisión, redondeada al peso. */
export function planDePagos(condiciones: CondicionesPlan) {
  const { monto, tasaEA, meses, primeraCuota, seguroMensual, comisionFng } = condiciones
  const i = tasaMensual(tasaEA)
  const fija = Math.round(cuota(monto, tasaEA, meses))
  const filas: FilaPlan[] = []
  let saldo = monto
  let saldoDelAnio = monto
  for (let numero = 1; numero <= meses; numero++) {
    if (numero % 12 === 1) saldoDelAnio = saldo
    const interes = Math.round(saldo * i)
    // La última cuota absorbe el redondeo: el saldo siempre termina en cero.
    const capital = numero === meses ? saldo : Math.min(saldo, fija - interes)
    const seguro = Math.round(saldo * seguroMensual)
    const fng = Math.round((saldoDelAnio * comisionFng) / 12)
    saldo -= capital
    filas.push({
      numero,
      fecha: sumarMeses(primeraCuota, numero - 1),
      interes,
      capital,
      seguro,
      fng,
      total: interes + capital + seguro + fng,
      saldo,
    })
  }
  const suma = (campo: 'interes' | 'seguro' | 'fng' | 'total') =>
    filas.reduce((total, fila) => total + fila[campo], 0)
  return {
    filas,
    intereses: suma('interes'),
    seguro: suma('seguro'),
    fng: suma('fng'),
    total: suma('total'),
  }
}

/**
 * Primera cuota: después del ciclo de cobro de los clientes y, como mínimo, un
 * mes después del desembolso, en el día de pago elegido.
 */
export function primeraCuota(hoy: string, diaPago: number) {
  const dia = String(diaPago).padStart(2, '0')
  const minimo = sumarMeses(hoy, 1)
  const candidata = `${minimo.slice(0, 8)}${dia}`
  return candidata >= minimo ? candidata : sumarMeses(candidata, 1)
}

/** Día de pago que deja unos días de holgura después de que pagan los clientes. */
export const diaPagoSugerido = (cicloCobro: CicloCobro) =>
  ({ contado: 5, 30: 10, 60: 15, 90: 20 })[cicloCobro]

export type CicloCobro = 'contado' | 30 | 60 | 90
