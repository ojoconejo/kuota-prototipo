import { Input, Label, TextField } from 'react-aria-components'
import { soloDigitos } from '../lib/nit'
import { Ayudas, etiqueta } from './Field'

interface CodeFieldProps {
  label: string
  value: string
  onChange: (codigo: string) => void
  error?: string
}

/** Código de 6 dígitos. Es un solo campo (se pega y se autocompleta bien) dibujado como 6 cajas. */
export function CodeField({ label, value, onChange, error }: CodeFieldProps) {
  return (
    <TextField
      value={value}
      onChange={(texto) => onChange(soloDigitos(texto).slice(0, 6))}
      isInvalid={Boolean(error)}
      validationBehavior="aria"
      className="flex flex-col gap-8"
    >
      <Label className={etiqueta}>{label}</Label>
      <div className="group relative self-start">
        <Input
          inputMode="numeric"
          autoComplete="one-time-code"
          className="peer absolute inset-0 z-10 w-full cursor-text text-body opacity-0"
        />
        <div aria-hidden className="flex gap-6">
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              className={`flex h-56 w-48 items-center justify-center rounded-xl border-[1.5px] bg-pure-white font-display text-heading-sm font-bold transition-colors duration-200 ${
                error ? 'border-error' : value[i] ? 'border-aqua-deep' : 'border-field'
              } ${i === Math.min(value.length, 5) ? 'group-focus-within:border-aqua-deep group-focus-within:outline-2 group-focus-within:outline-aqua-deep' : ''}`}
            >
              {value[i] && <span className="animate-entrar">{value[i]}</span>}
            </span>
          ))}
        </div>
      </div>
      <Ayudas error={error} />
    </TextField>
  )
}
