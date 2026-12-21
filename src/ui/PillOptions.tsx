import { Label, Radio, RadioGroup } from 'react-aria-components'
import { etiqueta } from './Field'

interface PillOptionsProps<T extends string | number> {
  legend: string
  name: string
  options: readonly { value: T; label: string }[]
  value: T | null
  onChange: (value: T) => void
}

/** Selección única corta, en fichas. */
export function PillOptions<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
}: PillOptionsProps<T>) {
  return (
    <RadioGroup
      name={name}
      value={value === null ? null : String(value)}
      onChange={(elegido) => {
        const opcion = options.find((o) => String(o.value) === elegido)
        if (opcion) onChange(opcion.value)
      }}
      orientation="horizontal"
    >
      <Label className={`mb-8 block ${etiqueta}`}>{legend}</Label>
      <div className="flex flex-wrap gap-8">
        {options.map((option) => (
          <Radio
            key={option.value}
            value={String(option.value)}
            className="flex min-h-44 cursor-pointer items-center rounded-full border border-field bg-pure-white px-16 text-body-sm font-medium transition-[background-color,border-color,scale] duration-200 hover:border-kuota-navy data-pressed:scale-95 data-selected:border-aqua data-selected:bg-aqua data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-aqua-deep"
          >
            {option.label}
          </Radio>
        ))}
      </div>
    </RadioGroup>
  )
}
