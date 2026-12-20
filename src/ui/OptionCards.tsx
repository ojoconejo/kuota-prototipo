import { CircleCheck, type LucideIcon } from 'lucide-react'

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
    <fieldset>
      <legend className="mb-16 text-body-sm font-medium">{legend}</legend>
      <div className="flex flex-col gap-16">
        {options.map(({ value: optionValue, title, description, icon: Icon }) => (
          // El borde pasa de 1 a 2px al seleccionar; el padding compensa para que nada se mueva.
          <label
            key={optionValue}
            className="group flex cursor-pointer items-center gap-16 rounded-2xl border border-pebble bg-pure-white p-24 transition-colors duration-120 hover:bg-aqua-mist has-checked:border-2 has-checked:border-aqua has-checked:bg-aqua-mist has-checked:p-23 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-aqua-deep"
          >
            <input
              type="radio"
              name={name}
              value={optionValue}
              checked={value === optionValue}
              onChange={() => onChange(optionValue)}
              className="sr-only"
            />
            {Icon && (
              <Icon aria-hidden size={24} strokeWidth={1.75} className="shrink-0 text-aqua-deep" />
            )}
            <span className="flex-1">
              <span className="block font-semibold">{title}</span>
              {description && <span className="block text-body-sm text-slate">{description}</span>}
            </span>
            <CircleCheck
              aria-hidden
              size={24}
              strokeWidth={1.75}
              className="invisible shrink-0 text-aqua-deep group-has-checked:visible"
            />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
