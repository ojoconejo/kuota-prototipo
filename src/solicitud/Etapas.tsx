import { Check } from 'lucide-react'
import { textos } from '../content/es-CO'
import type { Etapa, Expediente } from '../estado/expediente'
import { fechaCompromiso, fechaHora, sumarDiasHabiles } from '../lib/calendario'

const t = textos.solicitud.estado
export const etapas = Object.keys(t.etapas) as Etapa[]

export const etapaActual = ({ hitos }: Expediente) =>
  etapas.find((etapa) => !hitos[etapa]) ?? 'desembolso'

export const limiteDecision = ({ hitos }: Expediente) =>
  fechaCompromiso(sumarDiasHabiles(new Date(hitos.documentos ?? Date.now()), 2))

/** Una barra más por cada etapa completa. */
export function BarrasEtapas({ expediente }: { expediente: Expediente }) {
  return (
    <span aria-hidden className="flex h-40 items-end gap-4">
      {etapas.map((etapa, i) => (
        <span
          key={etapa}
          className={`w-6 rounded-full ${expediente.hitos[etapa] ? 'bg-aqua' : 'bg-pebble'}`}
          style={{ height: `${30 + i * 11.6}%` }}
        />
      ))}
    </span>
  )
}

/** La misma línea de etapas para el cliente y el asesor. */
export function Etapas({ expediente }: { expediente: Expediente }) {
  const actual = etapaActual(expediente)
  return (
    <ol>
      {etapas.map((etapa, i) => {
        const hito = expediente.hitos[etapa]
        const esActual = etapa === actual && !hito
        const compromiso = t.compromisos[etapa]
        return (
          <li key={etapa} className="relative flex gap-16 pb-24 last:pb-0">
            {i < etapas.length - 1 && (
              <span
                aria-hidden
                className={`absolute top-32 bottom-0 left-15 w-2 ${hito ? 'bg-aqua' : 'bg-pebble'}`}
              />
            )}
            <span
              aria-hidden
              className={`flex size-32 shrink-0 items-center justify-center rounded-full border-2 ${
                hito
                  ? 'border-aqua bg-aqua'
                  : esActual
                    ? 'border-kuota-navy bg-pure-white'
                    : 'border-pebble bg-pure-white'
              }`}
            >
              {hito && <Check size={16} strokeWidth={3} />}
              {esActual && <span className="size-10 rounded-full bg-kuota-navy" />}
            </span>
            <div aria-current={esActual ? 'step' : undefined} className="pt-4">
              <p className={hito || esActual ? 'font-semibold' : 'text-ash'}>
                {t.etapas[etapa]}
                {(hito || esActual) && (
                  <span className="sr-only">. {hito ? t.completada : t.actual}</span>
                )}
              </p>
              {hito ? (
                <p className="text-body-sm text-slate">{fechaHora(new Date(hito))}</p>
              ) : (
                esActual && (
                  <p className="text-body-sm text-slate">
                    {typeof compromiso === 'function'
                      ? compromiso(limiteDecision(expediente))
                      : compromiso}
                  </p>
                )
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
