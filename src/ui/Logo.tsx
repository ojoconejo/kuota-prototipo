import { Link } from 'react-router'
import { textos } from '../content/es-CO'

/**
 * Provisional: solo el nombre en la fuente de títulos, sin imitar el ícono.
 * Cuando lleguen los archivos a public/brand/, cambiar el texto por la imagen aquí.
 */
export function Logo() {
  return (
    <Link
      to="/"
      aria-label={textos.comun.irAlInicio}
      className="inline-flex min-h-44 items-center font-display text-heading-sm font-extrabold"
    >
      {textos.comun.marca}
    </Link>
  )
}
