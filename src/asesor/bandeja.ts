import { completarHasta, escenarios, expedienteDe } from '../demo/escenarios'
import { useEstado, type Expediente } from '../estado/expediente'
import { puedeSeguir, type Ruta } from '../solicitud/pantallas'

export type EstadoBandeja = 'contactar' | 'documentos' | 'estudio' | 'firma' | 'curso' | 'cerrada'
export type Tiempo = 'a_tiempo' | 'por_vencer' | 'vencida'

const HORA = 3_600_000

/** En qué fila de trabajo va una solicitud. */
export function estadoBandeja(e: Expediente): EstadoBandeja {
  if (!e.decision) return 'curso'
  if (e.desembolso || e.decision.salida === 'no_por_ahora') return 'cerrada'
  if (e.limiteContacto && !e.contactado) return 'contactar'
  if (!puedeSeguir(e)) return 'estudio'
  if (e.hitos.decision) return 'firma'
  return e.hitos.estudio ? 'estudio' : 'documentos'
}

/** Semáforo del compromiso de contacto. */
export function tiempoContacto(e: Expediente, ahora: number): Tiempo | null {
  if (!e.limiteContacto || e.contactado || estadoBandeja(e) === 'cerrada') return null
  const falta = Date.parse(e.limiteContacto) - ahora
  if (falta < 0) return 'vencida'
  return falta < 3 * HORA ? 'por_vencer' : 'a_tiempo'
}

/** Solicitudes ficticias para que la bandeja no esté vacía. */
const EJEMPLOS: { escenario: string; hasta: Ruta; limite?: number; conAsesor?: boolean }[] = [
  { escenario: 'asesor', hasta: 'resultado', limite: 2 * HORA, conAsesor: true },
  { escenario: 'no-validado', hasta: 'resultado', limite: -HORA },
  { escenario: 'contraoferta', hasta: 'documentos' },
  { escenario: 'preaprobado', hasta: 'estado' },
  { escenario: 'facultades', hasta: 'oferta', conAsesor: true },
]

export async function sembrarBandeja() {
  const { expedientes, guardar } = useEstado.getState()
  const presentes = new Set(Object.values(expedientes).map(({ escenario }) => escenario))
  const nuevos: Expediente[] = []
  for (const { escenario, hasta, limite, conAsesor } of EJEMPLOS) {
    if (presentes.has(escenario)) continue
    const datos = escenarios.find(({ id }) => id === escenario)!
    const expediente = await completarHasta(expedienteDe(datos), hasta)
    expediente.id = `K-${datos.nit.slice(-6)}`
    if (conAsesor) Object.assign(expediente, { origen: 'asistido', canal: 'asistido' })
    if (limite) expediente.limiteContacto = new Date(Date.now() + limite).toISOString()
    nuevos.push(expediente)
  }
  if (nuevos.length > 0) guardar(nuevos)
}
