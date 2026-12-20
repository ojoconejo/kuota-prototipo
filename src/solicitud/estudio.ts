import { textos } from '../content/es-CO'
import { useEstado } from '../estado/expediente'
import { correoOculto, ultimosCuatro } from '../lib/enmascarar'

const t = textos.solicitud.estado

/** Cierra el estudio y avisa. Sin `id`, el expediente en pantalla. */
export function terminarEstudio(id?: string) {
  const { expedientes, actualId, editar, enviar } = useEstado.getState()
  const expediente = expedientes[id ?? actualId]
  if (!expediente || expediente.hitos.decision || !expediente.hitos.estudio) return
  editar(
    {
      hitos: { ...expediente.hitos, decision: new Date().toISOString() },
      demorado: false,
      enComite: false,
    },
    expediente.id,
  )
  const { correo, celular } = expediente.respuestas
  enviar({ canal: 'correo', para: correoOculto(correo), texto: t.mensajeCorreo })
  // WhatsApp solo con permiso, y sin ningún dato del crédito.
  if (expediente.autorizaciones.whatsapp) {
    enviar({ canal: 'whatsapp', para: ultimosCuatro(celular), texto: t.mensajeWhatsapp })
  }
}
