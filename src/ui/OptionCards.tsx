import { CircleCheck, type LucideIcon } from 'lucide-react'
import { Label, Radio, RadioGroup } from 'react-aria-components'
import { etiqueta } from './Field'

interface Option<T extends string> {
  value: T
  title: string
  description?: string
  icon?: LucideIcon
}

interface OptionCardsProps<T extends string> {
  legend: string
  name: string
  options: readonly Option<T>[]
  value: T | null
  onChange: (value: T) => void
}

/** Pregunta de selección única en tarjetas. */
export function OptionCards<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: OptionCardsProps<T>) {
  return (
    <RadioGroup name={name} value={value} onChange={(elegido) => onChange(elegido as T)}>
      <Label className={`mb-16 block ${etiqueta}`}>{legend}</Label>
      <div className="flex flex-col gap-16">
        {options.map(({ value: optionValue, title, description, icon: Icon }) => (
          // El borde pasa de 1 a 2px al seleccionar; el padding compensa para que nada se mueva.
          <Radio
            key={optionValue}
            value={optionValue}
            className="group flex cursor-pointer items-center gap-16 rounded-2xl border border-pebble bg-pure-white p-24 transition-[background-color,border-color,translate] duration-200 hover:-translate-y-2 hover:border-aqua-deep data-selected:border-2 data-selected:border-aqua data-selected:bg-aqua-mist data-selected:p-23 data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-aqua-deep"
          >
            {Icon && (
              <span className="flex size-48 shrink-0 items-center justify-center rounded-xl bg-aqua-mist text-aqua-deep transition-colors duration-200 group-data-selected:bg-aqua group-data-selected:text-kuota-navy">
                <Icon aria-hidden size={24} strokeWidth={1.75} />
              </span>
            )}
            <span className="flex-1">
              <span className="block font-semibold">{title}</span>
              {description && <span className="block text-body-sm text-slate">{description}</span>}
            </span>
            <CircleCheck
              aria-hidden
              size={24}
              strokeWidth={1.75}
              className="shrink-0 scale-50 text-aqua-deep opacity-0 transition duration-200 group-data-selected:scale-100 group-data-selected:opacity-100"
            />
          </Radio>
        ))}
      </div>
    </RadioGroup>
  )
}
