/** Fechas de Colombia: UTC-5 todo el año, sin horario de verano. */
const DIA = 86_400_000
const DESFASE = 5 * 3_600_000
const APERTURA = 8
const CIERRE = 17

/** Hora de Bogotá leída con los métodos UTC. */
const enBogota = (fecha: Date) => new Date(fecha.getTime() - DESFASE)
const desdeBogota = (local: Date) => new Date(local.getTime() + DESFASE)

const clave = (local: Date) => local.toISOString().slice(0, 10)

/** YYYY-MM-DD en Bogotá. */
export const fechaISO = (fecha: Date) => clave(enBogota(fecha))

/** Mediodía de Bogotá de una fecha YYYY-MM-DD: así ningún formato la corre de día. */
export const desdeISO = (iso: string) => new Date(`${iso}T12:00:00-05:00`)

function pascua(anio: number) {
  const a = anio % 19
  const b = Math.floor(anio / 100)
  const c = anio % 100
  const h =
    (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return Date.UTC(anio, Math.floor(n / 31) - 1, (n % 31) + 1)
}

const cache = new Map<number, Set<string>>()

/** Festivos de un año: fijos, trasladados al lunes (Ley Emiliani) y los que dependen de Pascua. */
export function festivos(anio: number) {
  const guardados = cache.get(anio)
  if (guardados) return guardados
  const fecha = (mes: number, dia: number) => Date.UTC(anio, mes - 1, dia)
  const alLunes = (dia: number) => dia + ((8 - new Date(dia).getUTCDay()) % 7) * DIA
  const domingo = pascua(anio)
  const dias = [
    ...[fecha(1, 1), fecha(5, 1), fecha(7, 20), fecha(8, 7), fecha(12, 8), fecha(12, 25)],
    ...[domingo - 3 * DIA, domingo - 2 * DIA],
    ...[fecha(1, 6), fecha(3, 19), fecha(6, 29), fecha(8, 15), fecha(10, 12), fecha(11, 1)].map(
      alLunes,
    ),
    ...[fecha(11, 11), domingo + 39 * DIA, domingo + 60 * DIA, domingo + 68 * DIA].map(alLunes),
  ]
  const conjunto = new Set(dias.map((dia) => clave(new Date(dia))))
  cache.set(anio, conjunto)
  return conjunto
}

const esHabil = (local: Date) =>
  local.getUTCDay() % 6 !== 0 && !festivos(local.getUTCFullYear()).has(clave(local))

function siguienteHabil(local: Date) {
  let dia = new Date(local.getTime() + DIA)
  while (!esHabil(dia)) dia = new Date(dia.getTime() + DIA)
  return dia
}

const aLas = (local: Date, hora: number) =>
  new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), hora))

/**
 * Suma días hábiles conservando la hora. Lo que llega fuera de horario
 * (8 a. m. a 5 p. m.) empieza a contar en la siguiente apertura.
 */
export function sumarDiasHabiles(desde: Date, dias: number) {
  let local = enBogota(desde)
  if (!esHabil(local) || local.getUTCHours() >= CIERRE)
    local = aLas(siguienteHabil(local), APERTURA)
  else if (local.getUTCHours() < APERTURA) local = aLas(local, APERTURA)
  for (let i = 0; i < dias; i++) local = siguienteHabil(local)
  return desdeBogota(local)
}

/** Meses cumplidos entre dos fechas YYYY-MM-DD. */
export function mesesEntre(desde: string, hasta: string) {
  const [a1 = 0, m1 = 0, d1 = 0] = desde.split('-').map(Number)
  const [a2 = 0, m2 = 0, d2 = 0] = hasta.split('-').map(Number)
  return (a2 - a1) * 12 + m2 - m1 - (d2 < d1 ? 1 : 0)
}

/** Suma meses; si el día no existe en el mes de llegada, usa el último. */
export function sumarMeses(iso: string, meses: number) {
  const [anio = 0, mes = 1, dia = 1] = iso.split('-').map(Number)
  const ultimo = new Date(Date.UTC(anio, mes + meses, 0)).getUTCDate()
  return clave(new Date(Date.UTC(anio, mes - 1 + meses, Math.min(dia, ultimo))))
}

const formato = (opciones: Intl.DateTimeFormatOptions) => {
  const intl = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', ...opciones })
  return (fecha: Date) => intl.format(fecha)
}

/** 15 de abril de 2027 */
export const fechaLarga = formato({ day: 'numeric', month: 'long', year: 'numeric' })
/** 20 dic 2026, 10:15 a. m. */
export const fechaHora = formato({ dateStyle: 'medium', timeStyle: 'short' })
const diaSemana = formato({ weekday: 'long', day: 'numeric', month: 'long' })
const hora = formato({ timeStyle: 'short' })
/** martes 22 de diciembre a las 11:00 a. m. */
export const fechaCompromiso = (fecha: Date) =>
  `${diaSemana(fecha).replace(',', '')} a las ${hora(fecha)}`
