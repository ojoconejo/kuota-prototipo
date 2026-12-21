import { Slider as AriaSlider, SliderThumb, SliderTrack } from 'react-aria-components'

interface SliderProps {
  /** Nombre para lectores de pantalla: la etiqueta visible es la del campo de al lado. */
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step: number
}

/** Deslizador de pesos con el tramo recorrido en aguamarina; el pulgar crece al tomarlo. */
export function Slider({ label, value, onChange, min, max, step }: SliderProps) {
  return (
    <AriaSlider
      aria-label={label}
      value={value}
      onChange={onChange}
      minValue={min}
      maxValue={max}
      step={step}
      // El lector de pantalla oye el monto en pesos.
      formatOptions={{ style: 'currency', currency: 'COP', maximumFractionDigits: 0 }}
      className="w-full"
    >
      <SliderTrack className="group relative h-44 w-full cursor-pointer">
        {({ state }) => (
          <>
            <span className="absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 rounded-full bg-pebble" />
            <span
              className="absolute top-1/2 left-0 h-6 -translate-y-1/2 rounded-full bg-aqua"
              style={{ width: `${state.getThumbPercent(0) * 100}%` }}
            />
            <SliderThumb className="top-1/2 size-28 rounded-full border-[3px] border-pure-white bg-aqua-deep transition-[scale] duration-150 group-hover:scale-110 data-dragging:scale-125 data-focus-visible:outline-2 data-focus-visible:outline-offset-4 data-focus-visible:outline-aqua-deep" />
          </>
        )}
      </SliderTrack>
    </AriaSlider>
  )
}
