import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { Checkbox as AriaCheckbox } from 'react-aria-components'

interface CheckboxProps {
  label: string
  checked?: boolean
  onChange?: (checked: boolean) => void
  /** Contenido bajo la etiqueta, fuera de ella: un enlace aquí no marca la casilla. */
  children?: ReactNode
}

/** Nunca viene marcada: quien la marca es siempre la persona. */
export function Checkbox({ label, checked, onChange, children }: CheckboxProps) {
  return (
    <div>
      <AriaCheckbox
        {...(checked !== undefined && { isSelected: checked })}
        onChange={onChange}
        className="group flex min-h-44 cursor-pointer items-start gap-16 py-10"
      >
        <span className="flex size-24 shrink-0 items-center justify-center rounded-checkbox border-[1.5px] border-field bg-pure-white transition-[background-color,border-color,scale] duration-200 group-hover:border-kuota-navy group-data-pressed:scale-90 group-data-selected:border-aqua group-data-selected:bg-aqua group-data-focus-visible:outline-2 group-data-focus-visible:outline-offset-2 group-data-focus-visible:outline-aqua-deep">
          <Check
            aria-hidden
            size={16}
            strokeWidth={3}
            className="scale-50 text-kuota-navy opacity-0 transition duration-200 ease-out group-data-selected:scale-100 group-data-selected:opacity-100"
          />
        </span>
        <span>{label}</span>
      </AriaCheckbox>
      {children && <div className="pl-40">{children}</div>}
    </div>
  )
}
