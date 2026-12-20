import { useEffect } from 'react'
import { textos } from '../../content/es-CO'
import { useExpediente } from '../../estado/expediente'
import { correoOculto } from '../../lib/enmascarar'
import { Alert } from '../../ui/Alert'
import { Card } from '../../ui/Card'
import { terminarEstudio } from '../estudio'
import { BarrasEtapas, Etapas, limiteDecision } from '../Etapas'
import { Paso } from '../Paso'
import { usePaso } from '../usePaso'

const t = textos.solicitud.estado
const DURACION_ESTUDIO = 10_000

export function Estado() {
  const { siguiente } = usePaso('estado')
  const expediente = useExpediente()
  const { hitos, demorado, enComite, respuestas, autorizaciones } = expediente
  const enEstudio = Boolean(hitos.estudio) && !hitos.decision

  // Así se puede recorrer la demo sin abrir el panel.
  useEffect(() => {
    if (!enEstudio || demorado || enComite) return
    const reloj = setTimeout(() => terminarEstudio(), DURACION_ESTUDIO)
    return () => clearTimeout(reloj)
  }, [enEstudio, demorado, enComite])

  return (
    <Paso
      ruta="estado"
      titulo={t.titulo}
      boton={t.ver}
      onSubmit={siguiente}
      falta={!hitos.decision && t.esperando}
      indicador="navy"
    >
      <div role="status" className="empty:hidden">
        {hitos.decision && (
          <Alert tone="success" title={t.lista}>
            {t.listaTexto}
          </Alert>
        )}
        {demorado && (
          <Alert tone="warning" title={t.demorado}>
            {t.demoradoTexto(limiteDecision(expediente))}
          </Alert>
        )}
      </div>
      <Card className="flex flex-col gap-32 sm:p-32">
        <div className="flex items-end justify-between gap-16">
          <p className="text-body-sm text-slate">{enEstudio && !demorado && t.simulacion}</p>
          <BarrasEtapas expediente={expediente} />
        </div>
        <Etapas expediente={expediente} />
      </Card>
      <section>
        <h2 className="mb-8 text-subheading">{t.avisos}</h2>
        <p className="text-slate">{t.avisosCorreo(correoOculto(respuestas.correo))}</p>
        <p className="text-slate">{autorizaciones.whatsapp ? t.avisosWhatsapp : t.sinWhatsapp}</p>
      </section>
    </Paso>
  )
}
