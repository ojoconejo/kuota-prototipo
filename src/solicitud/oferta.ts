import type { Expediente } from '../estado/expediente'
import { fechaISO } from '../lib/calendario'
import { cuota, montoPorCuota, planDePagos, primeraCuota, redondearAMillon } from '../motor/calculo'
import { techoTasa, usuraVigente, type Configuracion } from '../motor/configuracion'

const PLAZOS = [3, 6, 12, 18, 24, 36]

/** La aprobada en el estudio, pero nunca por encima del techo vigente el día de la oferta. */
export const tasaVigente = ({ decision }: Expediente, { tasas }: Configuracion) =>
  Math.min(decision?.tasaEA ?? 0, techoTasa(tasas))

export const puedeEmitir = ({ tasas }: Configuracion) => usuraVigente(tasas, fechaISO(new Date()))

export function plazosDisponibles({ decision }: Expediente, { perfiles }: Configuracion) {
  if (!decision) return []
  const perfil = perfiles.find(({ id }) => id === decision.perfilId)
  const [minimo, maximo] = [perfil?.plazoMin ?? decision.plazo, perfil?.plazoMax ?? decision.plazo]
  return [...new Set([...PLAZOS.filter((p) => p >= minimo && p <= maximo), decision.plazo])].sort(
    (a, b) => a - b,
  )
}

/** A menor plazo, la misma cuota máxima alcanza para menos. Nunca pasa de lo aprobado. */
export function montoMaximoA(expediente: Expediente, config: Configuracion, plazo: number) {
  const { decision } = expediente
  if (!decision) return 0
  const tasa = tasaVigente(expediente, config)
  const cuotaMaxima = cuota(decision.montoMaximo, tasa, decision.plazo)
  return Math.min(
    decision.montoMaximo,
    redondearAMillon(montoPorCuota(cuotaMaxima, tasa, plazo) + 1),
  )
}

export function planDeOferta(
  expediente: Expediente,
  config: Configuracion,
  { monto, plazo, diaPago }: { monto: number; plazo: number; diaPago: number },
) {
  const { seguroMensual, comisionFng } = config.reglas
  const desde = expediente.desembolso?.fecha ?? new Date().toISOString()
  return planDePagos({
    monto,
    tasaEA: tasaVigente(expediente, config),
    meses: plazo,
    primeraCuota: primeraCuota(fechaISO(new Date(desde)), diaPago),
    seguroMensual,
    comisionFng: expediente.decision?.conFng ? comisionFng : 0,
  })
}
