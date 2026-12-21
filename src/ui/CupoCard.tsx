import type { ReactNode } from 'react'
import { textos } from '../content/es-CO'
import { formatoPesos } from '../lib/dinero'
import { Money } from './Money'

/** Las tres barras del logo junto al monto: crecen al aparecer. */
function BarrasCupo() {
  // En em: las barras miden 12px junto al monto grande y se achican con él.
  const barra = 'w-[0.24em] origin-bottom animate-crecer rounded-full'
  return (
    <span aria-hidden className="relative flex h-[1.15em] shrink-0 items-end gap-[0.12em]">
      <span className={`h-[40%] bg-aqua ${barra}`} />
      <span className={`h-[70%] bg-aqua ${barra}`} />
      <span className="flex h-full flex-col gap-[0.08em]">
        <span className="size-[0.24em] shrink-0 rounded-full bg-signal-yellow" />
        <span className={`min-h-0 flex-1 bg-signal-yellow ${barra}`} />
      </span>
    </span>
  )
}

interface CupoCardProps {
  monto: number
  cuota: number
  plazo: number
  className?: string
  /** El monto sube desde cero al aparecer. */
  contar?: boolean
  children?: ReactNode
}

/** La única pieza amarilla de la pantalla donde aparezca. */
export function CupoCard({ monto, cuota, plazo, className = '', contar, children }: CupoCardProps) {
  return (
    <div className={className}>
      <p className="text-caption text-ash">{textos.cupo.antetitulo}</p>
      <div className="my-16 flex items-center justify-between gap-16 font-display text-heading font-bold sm:text-heading-lg lg:text-display">
        <Money value={monto} contar={contar} />
        <BarrasCupo />
      </div>
      <p className="text-slate">{textos.cupo.cuota(formatoPesos(cuota), plazo)}</p>
      {children ?? <p className="mt-16 text-caption text-ash">{textos.cupo.aviso}</p>}
    </div>
  )
}
