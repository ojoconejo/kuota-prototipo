import { Headset, MousePointerClick } from 'lucide-react'
import { textos } from '../content/es-CO'
import type { Canal } from '../motor/configuracion'

const t = textos.asesor

/** Cómo empezó la solicitud: por su cuenta o acompañada por un asesor. */
export function Origen({ origen, pidioAsesor = false }: { origen: Canal; pidioAsesor?: boolean }) {
  const Icono = origen === 'asistido' ? Headset : MousePointerClick
  return (
    <span
      className={`inline-flex items-center gap-6 rounded-full px-10 py-2 text-caption font-medium whitespace-nowrap ${
        origen === 'asistido' ? 'bg-navy-tint text-kuota-navy' : 'bg-aqua-mist text-info'
      }`}
    >
      <Icono aria-hidden size={14} strokeWidth={1.75} />
      {t.origenes[origen]}
      {pidioAsesor && <span className="font-normal text-slate">· {t.pidioAsesor}</span>}
    </span>
  )
}
