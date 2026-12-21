import { formatoHablado, formatoPesos } from '../lib/dinero'
import { useCifra } from '../lib/movimiento'

interface MoneyProps {
  value: number
  className?: string
  /** La cifra visible sube desde cero; el lector de pantalla oye solo el valor final. */
  contar?: boolean
  /** Para empezar a contar cuando la cifra entra en pantalla. */
  activo?: boolean
}

/** Cifra en pesos que los lectores de pantalla leen completa. */
export function Money({ value, className = '', contar, activo = true }: MoneyProps) {
  const visible = useCifra(value, { activo: Boolean(contar) && activo, duracion: 1400 })
  const cifra = contar ? Math.round(visible) : value
  return (
    <span className={`whitespace-nowrap tabular-nums ${className}`}>
      <span aria-hidden>{formatoPesos(cifra)}</span>
      <span className="sr-only">{formatoHablado(value)}</span>
    </span>
  )
}
