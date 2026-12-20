import { textos } from '../content/es-CO'

export type Tramo = 1 | 2 | 3 | 4

const bars = [
  { tramo: 1, height: 'h-12' },
  { tramo: 2, height: 'h-18' },
  { tramo: 3, height: 'h-24' },
  { tramo: 4, height: 'h-30' },
] as const

interface StepperProps {
  current: Tramo
  /** 'navy' cuando la pantalla ya tiene otro toque amarillo. */
  highlight?: 'yellow' | 'navy'
}

/** Indicador de pasos con las barras del logo. */
export function Stepper({ current, highlight = 'yellow' }: StepperProps) {
  const currentColor = highlight === 'yellow' ? 'bg-signal-yellow' : 'bg-kuota-navy'
  return (
    <div className="flex items-center gap-16">
      <div aria-hidden className="flex items-end gap-6">
        {bars.map(({ tramo, height }) => (
          <span
            key={tramo}
            className={`w-8 rounded-full ${height} ${
              tramo < current ? 'bg-aqua' : tramo === current ? currentColor : 'bg-pebble'
            }`}
          />
        ))}
      </div>
      <p className="text-body-sm font-medium">{textos.tramos.progreso(current)}</p>
    </div>
  )
}
