import { useId } from 'react'
import { soloDigitos } from '../lib/nit'

interface CodeFieldProps {
  label: string
  value: string
  onChange: (codigo: string) => void
  error?: string
}

/** Código de 6 dígitos. Es un solo campo (se pega y se autocompleta bien) dibujado como 6 cajas. */
export function CodeField({ label, value, onChange, error }: CodeFieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-8">
      <label htmlFor={id} className="text-body-sm font-medium">
        {label}
      </label>
      <div className="group relative self-start">
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(soloDigitos(event.target.value).slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="peer absolute inset-0 z-10 w-full cursor-text text-body opacity-0"
        />
        <div aria-hidden className="flex gap-6">
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              className={`flex h-56 w-48 items-center justify-center rounded-xl border-[1.5px] bg-pure-white font-display text-heading-sm font-bold ${
                error ? 'border-error' : 'border-field'
              } ${i === Math.min(value.length, 5) ? 'group-focus-within:border-aqua-deep group-focus-within:outline-2 group-focus-within:outline-aqua-deep' : ''}`}
            >
              {value[i]}
            </span>
          ))}
        </div>
      </div>
      <p id={`${id}-error`} aria-live="polite" className="text-body-sm text-error empty:hidden">
        {error}
      </p>
    </div>
  )
}
