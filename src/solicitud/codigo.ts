import { textos } from '../content/es-CO'
import { useEstado } from '../estado/expediente'
import { servicios } from '../services'

/** Código fijo de la demo: aparece en el panel y en la bandeja de mensajes. */
export const CODIGO_DEMO = '246810'
export const INTENTOS_CODIGO = 3

/** Envía el código al correo registrado en la Cámara, nunca al que escribió el solicitante. */
export async function enviarCodigo(nit: string) {
  const respuesta = await servicios.otp(nit)
  if (!respuesta.ok) return null
  const para = respuesta.data.enviado_a
  useEstado
    .getState()
    .enviar({ canal: 'correo', para, texto: textos.solicitud.codigo.mensaje(CODIGO_DEMO) })
  return para
}

/** Demasiados códigos errados: lo revisa una persona y no se dice qué falló. */
export function bloquearSolicitud(limiteContacto: string) {
  useEstado.getState().editar(({ decision }) => ({
    limiteContacto,
    decision: decision && { ...decision, salida: 'no_validado', codigos: ['R06'], monto: 0 },
  }))
}
