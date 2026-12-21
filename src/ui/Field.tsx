import { Check, ChevronDown, CircleAlert } from 'lucide-react'
import { forwardRef, type InputHTMLAttributes } from 'react'
import {
  Button as AriaButton,
  ComboBox,
  FieldError,
  Group,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
  Text,
  TextField,
  useFilter,
} from 'react-aria-components'
import { textos } from '../content/es-CO'

/** Todos los controles de captura usan React Aria: misma etiqueta, ayuda, error y foco. */

interface Common {
  label: string
  hint?: string
  error?: string
}

export const etiqueta = 'text-body-sm font-medium'

/** Ayuda y error. El error vive en un nodo que siempre existe: aria-live solo anuncia cambios. */
export function Ayudas({ hint, error }: Omit<Common, 'label'>) {
  return (
    <>
      {hint && (
        <Text slot="description" className="text-body-sm text-ash">
          {hint}
        </Text>
      )}
      <div aria-live="polite" className="empty:hidden">
        <FieldError className="flex animate-entrar items-start gap-8 text-body-sm text-error">
          <CircleAlert aria-hidden size={16} strokeWidth={1.75} className="mt-3 shrink-0" />
          {error}
        </FieldError>
      </div>
    </>
  )
}

const cajaBase =
  'flex h-52 items-center rounded-xl border-[1.5px] bg-pure-white transition-[border-color,background-color] duration-200 hover:border-kuota-navy focus-within:border-aqua-deep focus-within:outline-2 focus-within:outline-aqua-deep'
export const caja = (error?: string) => `${cajaBase} ${error ? 'border-error' : 'border-field'}`

// El foco lo dibuja la caja, que también contiene el prefijo y el ícono.
const control =
  'h-full w-full min-w-0 bg-transparent text-body outline-none focus-visible:outline-none read-only:cursor-default'

interface FieldProps extends Common, Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  prefix?: string
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, error, id, prefix, className = '', ...props },
  ref,
) {
  return (
    <TextField
      id={id}
      isInvalid={Boolean(error)}
      validationBehavior="aria"
      className="flex flex-col gap-8"
    >
      <Label className={etiqueta}>{label}</Label>
      <div className={caja(error)}>
        {prefix && (
          <span aria-hidden className="pl-16 text-slate">
            {prefix}
          </span>
        )}
        {/* El valor y los eventos van directo al input: los campos de dígitos dan formato al escribir. */}
        <Input
          ref={ref}
          {...props}
          className={`${control} ${prefix ? 'pr-16 pl-8' : 'px-16'} tabular-nums ${className}`}
        />
      </div>
      <Ayudas hint={hint} error={error} />
    </TextField>
  )
})

export interface Opcion {
  value: string
  label: string
}

const lista = 'max-h-320 overflow-auto p-6 outline-none'
const panel =
  'w-(--trigger-width) rounded-xl border-[1.5px] border-kuota-navy bg-pure-white transition duration-150 data-entering:-translate-y-4 data-entering:opacity-0 data-exiting:opacity-0'

function Opciones({ options }: { options: readonly Opcion[] }) {
  return options.map((option) => (
    <ListBoxItem
      key={option.value}
      id={option.value}
      textValue={option.label}
      className="flex min-h-44 cursor-pointer items-center justify-between gap-16 rounded-checkbox px-12 text-body transition-colors duration-120 outline-none data-focused:bg-aqua-mist data-selected:font-semibold data-focus-visible:outline-2 data-focus-visible:outline-aqua-deep"
    >
      {({ isSelected }) => (
        <>
          {option.label}
          {isSelected && (
            <Check aria-hidden size={18} strokeWidth={2.25} className="shrink-0 text-aqua-deep" />
          )}
        </>
      )}
    </ListBoxItem>
  ))
}

interface SelectProps extends Common {
  options: readonly Opcion[]
  placeholder?: string
  /** '' es sin elegir. */
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  disabled?: boolean
  /** Para listas largas: se escribe para filtrar (por ejemplo, municipios). */
  buscar?: boolean
  id?: string
}

/** Lista desplegable. Con `buscar`, se convierte en un campo que filtra mientras se escribe. */
export function Select({
  label,
  hint,
  error,
  options,
  placeholder = textos.componentesBase.elige,
  value,
  defaultValue,
  onChange,
  disabled,
  buscar,
  id,
}: SelectProps) {
  const { contains } = useFilter({ sensitivity: 'base' })
  const comun = {
    id,
    isInvalid: Boolean(error),
    isDisabled: disabled,
    validationBehavior: 'aria' as const,
    className: 'group flex flex-col gap-8',
    ...(value !== undefined && { value: value || null }),
    ...(defaultValue !== undefined && { defaultValue: defaultValue || null }),
    onChange: (key: unknown) => onChange?.(key == null ? '' : String(key)),
  }
  const chevron = (
    <ChevronDown
      aria-hidden
      size={20}
      strokeWidth={1.75}
      className="shrink-0 transition-transform duration-200 group-data-open:rotate-180"
    />
  )

  if (buscar) {
    return (
      <ComboBox {...comun} defaultFilter={contains} menuTrigger="focus">
        <Label className={etiqueta}>{label}</Label>
        <Group className={`${caja(error)} pr-4`}>
          <Input placeholder={placeholder} className={`${control} px-16 placeholder:text-ash`} />
          <AriaButton className="flex size-44 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none">
            {chevron}
          </AriaButton>
        </Group>
        <Ayudas hint={hint} error={error} />
        <Popover className={panel} offset={6}>
          <ListBox
            className={lista}
            renderEmptyState={() => (
              <p className="px-12 py-10 text-body-sm text-ash">
                {textos.componentesBase.sinResultados}
              </p>
            )}
          >
            <Opciones options={options} />
          </ListBox>
        </Popover>
      </ComboBox>
    )
  }

  return (
    <AriaSelect {...comun} placeholder={placeholder}>
      <Label className={etiqueta}>{label}</Label>
      <AriaButton
        className={`${caja(error)} w-full cursor-pointer justify-between gap-8 px-16 text-left text-body outline-none data-disabled:cursor-not-allowed data-disabled:bg-disabled-bg group-data-open:border-aqua-deep`}
      >
        <SelectValue className="min-w-0 truncate data-placeholder:text-ash" />
        {chevron}
      </AriaButton>
      <Ayudas hint={hint} error={error} />
      <Popover className={panel} offset={6}>
        <ListBox className={lista}>
          <Opciones options={options} />
        </ListBox>
      </Popover>
    </AriaSelect>
  )
}
