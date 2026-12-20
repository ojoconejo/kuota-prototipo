import { Check } from 'lucide-react'
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  /** Contenido bajo la etiqueta, fuera de ella: un enlace aquí no marca la casilla. */
  children?: ReactNode
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, children, id: givenId, ...props },
  ref,
) {
  const generatedId = useId()
  const id = givenId ?? generatedId
  return (
    <div>
      <label htmlFor={id} className="flex min-h-44 cursor-pointer items-start gap-16 py-10">
        <span className="relative flex shrink-0">
          <input
            ref={ref}
            id={id}
            {...props}
            type="checkbox"
            className="peer size-24 cursor-pointer appearance-none rounded-checkbox border-[1.5px] border-field bg-pure-white transition-colors duration-120 checked:border-aqua checked:bg-aqua"
          />
          <Check
            aria-hidden
            size={16}
            strokeWidth={3}
            className="pointer-events-none absolute inset-4 hidden text-kuota-navy peer-checked:block"
          />
        </span>
        <span>{label}</span>
      </label>
      {children && <div className="pl-40">{children}</div>}
    </div>
  )
})
