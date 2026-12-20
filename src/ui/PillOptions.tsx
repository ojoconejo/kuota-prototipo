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
    <fieldset>
      <legend className="mb-8 text-body-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-8">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-44 cursor-pointer items-center rounded-full border border-field bg-pure-white px-16 text-body-sm font-medium transition-colors duration-120 hover:bg-aqua-mist has-checked:border-aqua has-checked:bg-aqua has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-aqua-deep"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
