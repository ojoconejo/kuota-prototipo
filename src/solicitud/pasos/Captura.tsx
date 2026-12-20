import { Camera, CircleCheck, LoaderCircle, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { textos } from '../../content/es-CO'
import { Button } from '../../ui/Button'

const t = textos.solicitud.identidad

interface CapturaProps {
  etiqueta: string
  ayuda: string
  camara: 'user' | 'environment'
  estado: 'pendiente' | 'revisando' | 'listo'
  /** La imagen no se guarda ni se envía: basta saber que se tomó. */
  onCaptura: () => void
}

/** Foto con la cámara si hay permiso; si no, archivo. */
export function Captura({ etiqueta, ayuda, camara, estado, onCaptura }: CapturaProps) {
  const [transmision, setTransmision] = useState<MediaStream | null>(null)
  const [sinCamara, setSinCamara] = useState(false)
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (video.current) video.current.srcObject = transmision
    // Apaga la cámara al cerrar la vista o al salir de la pantalla.
    return () => transmision?.getTracks().forEach((pista) => pista.stop())
  }, [transmision])

  const abrir = async () => {
    try {
      const opciones = { video: { facingMode: camara }, audio: false }
      setTransmision(await navigator.mediaDevices.getUserMedia(opciones))
    } catch {
      setSinCamara(true)
    }
  }

  if (estado !== 'pendiente') {
    const listo = estado === 'listo'
    const Icon = listo ? CircleCheck : LoaderCircle
    return (
      <p role="status" className="flex min-h-44 items-center gap-8 font-medium">
        <Icon
          aria-hidden
          size={20}
          strokeWidth={1.75}
          className={listo ? 'text-success' : 'animate-spin text-aqua-deep'}
        />
        {etiqueta}: {listo ? t.hecho : t.revisando}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <p className="font-medium">{etiqueta}</p>
      <p className="text-body-sm text-slate">{ayuda}</p>
      {transmision ? (
        <div className="flex flex-col gap-16">
          <video
            ref={video}
            autoPlay
            muted
            playsInline
            aria-label={t.vistaCamara}
            className={`aspect-4/3 w-full rounded-xl bg-kuota-navy object-cover ${camara === 'user' ? '-scale-x-100' : ''}`}
          />
          <Button
            onClick={() => {
              setTransmision(null)
              onCaptura()
            }}
          >
            {t.tomar}
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-8">
          {!sinCamara && (
            <Button variant="secondary" onClick={() => void abrir()}>
              <Camera aria-hidden size={20} strokeWidth={1.75} />
              {t.camara}
            </Button>
          )}
          <label className="inline-flex min-h-48 cursor-pointer items-center gap-8 rounded-full border-[1.5px] border-kuota-navy px-28 font-semibold transition-colors duration-120 hover:bg-aqua-mist has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-aqua-deep">
            <Upload aria-hidden size={20} strokeWidth={1.75} />
            {t.subir}
            <span className="sr-only">{etiqueta}</span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => event.target.files?.length && onCaptura()}
            />
          </label>
        </div>
      )}
      <p role="status" className="text-body-sm text-warning empty:hidden">
        {sinCamara && t.sinCamara}
      </p>
    </div>
  )
}
