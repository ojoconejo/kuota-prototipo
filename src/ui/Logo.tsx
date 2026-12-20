import { Link } from 'react-router'
import { textos } from '../content/es-CO'

const base = import.meta.env.BASE_URL

/** Archivos de public/brand/ sin cambios de forma ni color; `claro` es la versión blanca para fondos oscuros. */
export function Logo({ claro = false, className = '' }: { claro?: boolean; className?: string }) {
  return (
    <Link
      to="/"
      aria-label={textos.comun.irAlInicio}
      className={`inline-flex min-h-44 items-center ${className}`}
    >
      <img
        src={`${base}brand/${claro ? 'kuota-blanco' : 'kuota'}.svg`}
        alt=""
        width={100}
        height={32}
        className="h-32 w-auto"
      />
    </Link>
  )
}
