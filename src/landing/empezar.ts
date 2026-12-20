import { expedienteActual, expedienteNuevo, useEstado, type Respuestas } from '../estado/expediente'
import { puedeSeguir } from '../solicitud/pantallas'

/**
 * Prepara la solicitud y dice a qué pantalla ir. Retoma la que está en curso;
 * si ya terminó, o si se simula una nueva, abre otra.
 */
export function empezarSolicitud(
  simulacion?: Pick<Respuestas, 'montoPedido' | 'plazo' | 'destino'>,
) {
  const { abrir, responder } = useEstado.getState()
  const actual = expedienteActual()
  const enCurso = puedeSeguir(actual) && !actual.desembolso
  if (enCurso && !simulacion) return '/solicitud/resultado'
  if (actual.decision) abrir(expedienteNuevo())
  if (simulacion) responder(simulacion)
  return '/solicitud/inicio'
}
