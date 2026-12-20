import { ChevronDown, CircleAlert } from 'lucide-react'
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react'

interface Common {
  label: string
  hint?: string
  error?: string
}

interface ControlProps {
  id: string
  'aria-describedby': string | undefined
  'aria-invalid': true | undefined
}

/** Etiqueta, ayuda y error; el mismo armazón para todo control de captura. */
function FieldShell({
  label,
  hint,
  error,
  id: givenId,
  children,
}: Common & { id?: string; children: (control: ControlProps) => ReactNode }) {
  const generatedId = useId()
  const id = givenId ?? generatedId
  return (
    <div className="flex flex-col gap-8">
      <label htmlFor={id} className="text-body-sm font-medium">
        {label}
      </label>
      {children({
        id,
        'aria-describedby':
          [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {hint && (
        <p id={`${id}-hint`} className="text-body-sm text-ash">
          {hint}
        </p>
      )}
      {/* Siempre presente: aria-live solo anuncia cambios dentro de un nodo que ya existía. */}
      <div id={`${id}-error`} aria-live="polite" className="empty:hidden">
        {error && (
          <p className="flex items-start gap-8 text-body-sm text-error">
            <CircleAlert aria-hidden size={16} strokeWidth={1.75} className="mt-3 shrink-0" />
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

const boxBase =
  'flex h-52 items-center rounded-xl border-[1.5px] bg-pure-white transition-colors duration-120 focus-within:border-aqua-deep focus-within:outline-2 focus-within:outline-aqua-deep'
const box = (error?: string) => `${boxBase} ${error ? 'border-error' : 'border-field'}`

// El foco lo dibuja la caja, que también contiene el prefijo y el ícono.
const control =
  'h-full w-full min-w-0 bg-transparent text-body outline-none focus-visible:outline-none'

interface FieldProps extends Common, InputHTMLAttributes<HTMLInputElement> {
  prefix?: string
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, error, id, prefix, className = '', ...props },
  ref,
) {
  return (
    <FieldShell label={label} hint={hint} error={error} id={id}>
      {(controlProps) => (
        <div className={box(error)}>
          {prefix && (
            <span aria-hidden className="pl-16 text-slate">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            {...props}
            {...controlProps}
            className={`${control} ${prefix ? 'pr-16 pl-8' : 'px-16'} tabular-nums ${className}`}
          />
        </div>
      )}
    </FieldShell>
  )
})

interface SelectProps extends Common, SelectHTMLAttributes<HTMLSelectElement> {
  options: readonly { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, id, options, placeholder, className = '', ...props },
  ref,
) {
  return (
    <FieldShell label={label} hint={hint} error={error} id={id}>
      {(controlProps) => (
        <div className={`relative ${box(error)}`}>
          <select
            ref={ref}
            {...props}
            {...controlProps}
            className={`${control} cursor-pointer appearance-none pr-48 pl-16 ${className}`}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            size={20}
            strokeWidth={1.75}
            className="pointer-events-none absolute right-16"
          />
        </div>
      )}
    </FieldShell>
  )
})
