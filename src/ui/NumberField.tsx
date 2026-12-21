import { Group, Input, Label, NumberField as AriaNumberField } from 'react-aria-components'
import { Ayudas, caja, etiqueta } from './Field'

export type Formato = 'entero' | 'decimal' | 'porcentaje' | 'pesos'

const opciones: Record<Formato, Intl.NumberFormatOptions> = {
  entero: { maximumFractionDigits: 0 },
  decimal: { maximumFractionDigits: 2 },
  // 0.2927 se ve como 29,27 %.
  porcentaje: { style: 'percent', maximumFractionDigits: 2 },
  pesos: { style: 'currency', currency: 'COP', maximumFractionDigits: 0 },
}
// Un paso fino para que React Aria no redondee lo escrito al salir del campo.
const pasos: Record<Formato, number> = { entero: 1, decimal: 0.01, porcentaje: 0.0001, pesos: 1 }

interface NumberFieldProps {
  label: string
  value: number
  /** Vacío llega como NaN: la validación del administrador lo rechaza. */
  onChange: (valor: number) => void
  formato?: Formato
  hint?: string
  error?: string
  /** Etiqueta solo para lectores de pantalla (por ejemplo, dentro de una tabla). */
  etiquetaOculta?: boolean
}

/** Número en formato colombiano: separadores, % y $ los pone React Aria al salir del campo. */
export function NumberField({
  label,
  value,
  onChange,
  formato = 'entero',
  hint,
  error,
  etiquetaOculta,
}: NumberFieldProps) {
  const invalido = Boolean(error) || !Number.isFinite(value)
  return (
    <AriaNumberField
      value={value}
      onChange={onChange}
      minValue={0}
      step={pasos[formato]}
      formatOptions={opciones[formato]}
      isInvalid={invalido}
      validationBehavior="aria"
      className="flex flex-col gap-8"
    >
      <Label className={etiquetaOculta ? 'sr-only' : etiqueta}>{label}</Label>
      <Group className={`${caja(invalido ? (error ?? ' ') : undefined)} h-48`}>
        <Input className="h-full w-full min-w-0 bg-transparent px-14 text-right text-body tabular-nums outline-none" />
      </Group>
      <Ayudas hint={hint} error={error} />
    </AriaNumberField>
  )
}
