import { Check, Clock, ShieldCheck } from 'lucide-react'
import { textos } from '../content/es-CO'
import type { Tramo } from '../ui/Stepper'

const { pasos, seguridad } = textos.landing

/** Una promesa de seguridad por tramo, la que más pesa en ese momento. */
const promesa: Record<Tramo, string> = {
  1: seguridad.promesas[2],
  2: seguridad.promesas[3],
  3: seguridad.promesas[0],
  4: seguridad.promesas[1],
}

/**
 * Acompaña el formulario en pantallas grandes: los cuatro tramos, cuánto toma cada uno y dónde
 * va la persona. Solo textos fijos: nunca un dato encontrado en las fuentes.
 */
export function PanelRuta({ tramo }: { tramo: Tramo }) {
  return (
    <div className="relative isolate overflow-hidden rounded-2xl fondo-noche p-32 text-mist-white">
      <span aria-hidden className="absolute inset-0 -z-10 patron-barras" />
      <span aria-hidden className="absolute inset-0 -z-10 grano" />
      <h2 className="text-subheading">{pasos.titulo}</h2>
      <ol className="mt-24 flex flex-col">
        {pasos.lista.map((paso, i) => {
          const { titulo, tiempo } = paso
          const numero = (i + 1) as Tramo
          const hecho = numero < tramo
          const actual = numero === tramo
          return (
            <li
              key={titulo}
              aria-current={actual ? 'step' : undefined}
              className="relative flex gap-16 pb-24 last:pb-0"
            >
              {/* Línea que une los tramos; se llena hasta el actual. */}
              {i < pasos.lista.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute top-36 bottom-4 left-15 w-2 rounded-full ${hecho ? 'bg-aqua' : 'bg-mist-white/15'}`}
                />
              )}
              <span
                aria-hidden
                className={`relative flex size-32 shrink-0 items-center justify-center rounded-full font-display text-body-sm font-bold ${
                  hecho
                    ? 'bg-aqua text-kuota-navy'
                    : actual
                      ? 'bg-signal-yellow text-kuota-navy'
                      : 'border border-mist-white/30 text-mist-white/70'
                }`}
              >
                {hecho ? <Check size={16} strokeWidth={3} /> : numero}
                {actual && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-signal-yellow/40" />
                )}
              </span>
              <span className="flex flex-col gap-6 pt-4">
                <span
                  className={`text-body-sm leading-snug ${actual ? 'font-semibold text-mist-white' : hecho ? 'text-mist-white/80' : 'text-mist-white/60'}`}
                >
                  {titulo}
                </span>
                <span className="inline-flex items-center gap-6 text-caption text-mist-white/70">
                  <Clock aria-hidden size={12} strokeWidth={2} />
                  {tiempo}
                </span>
                {'nota' in paso && (
                  <span className="text-caption text-mist-white/70">{paso.nota}</span>
                )}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-32 flex gap-12 border-t border-mist-white/15 pt-24 text-body-sm">
        <ShieldCheck aria-hidden size={20} strokeWidth={1.75} className="shrink-0 text-aqua" />
        {promesa[tramo]}
      </p>
      <p className="mt-16 text-caption text-mist-white/70">{pasos.nota}</p>
    </div>
  )
}
