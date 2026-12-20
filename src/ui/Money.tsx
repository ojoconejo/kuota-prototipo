import { formatoHablado, formatoPesos } from '../lib/dinero'

interface MoneyProps {
  value: number
  className?: string
}

/** Cifra en pesos que los lectores de pantalla leen completa. */
export function Money({ value, className = '' }: MoneyProps) {
  return (
    <span className={`whitespace-nowrap tabular-nums ${className}`}>
      <span aria-hidden>{formatoPesos(value)}</span>
      <span className="sr-only">{formatoHablado(value)}</span>
    </span>
  )
}
