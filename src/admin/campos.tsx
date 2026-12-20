import { useState } from 'react'

interface NumeroProps {
  value: number
  onChange: (valor: number) => void
  /** Se edita en puntos porcentuales: 0.25 se ve como 25. */
  porcentaje?: boolean
  label?: string
  id?: string
}

const aTexto = (valor: number, porcentaje?: boolean) =>
  Number.isFinite(valor)
    ? new Intl.NumberFormat('es-CO', { maximumFractionDigits: 4 }).format(
        porcentaje ? valor * 100 : valor,
      )
    : ''

/** 1.234,5 → 1234.5. Vacío o mal escrito → NaN, que la validación rechaza. */
export const aNumero = (texto: string) =>
  /^\d[\d.]*(,\d+)?$/.test(texto.trim())
    ? Number(texto.trim().replaceAll('.', '').replace(',', '.'))
    : Number.NaN

/** Número en formato colombiano. Mientras se escribe se respeta el texto; al salir se ordena. */
export function NumeroEntrada({ value, onChange, porcentaje, label, id }: NumeroProps) {
  const [texto, setTexto] = useState<string | null>(null)
  const invalido = !Number.isFinite(value)
  return (
    <input
      id={id}
      aria-label={label}
      aria-invalid={invalido || undefined}
      inputMode="decimal"
      value={texto ?? aTexto(value, porcentaje)}
      onFocus={() => setTexto(aTexto(value, porcentaje))}
      onBlur={() => setTexto(null)}
      onChange={(event) => {
        setTexto(event.target.value)
        const numero = aNumero(event.target.value)
        // Sin los decimales sobrantes de dividir entre 100.
        onChange(porcentaje ? Number((numero / 100).toPrecision(12)) : numero)
      }}
      className={`h-44 w-full min-w-96 rounded-xl border-[1.5px] bg-pure-white px-12 text-right tabular-nums ${invalido ? 'border-error' : 'border-field'}`}
    />
  )
}

export function Etiquetado({
  label,
  children,
  id,
}: {
  label: string
  id: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-8">
      <label htmlFor={id} className="text-body-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  )
}
