import { Link } from 'react-router'
import { PageShell } from '../app/PageShell'
import { textos } from '../content/es-CO'
import { ButtonLink } from '../ui/Button'

const { inicio } = textos

const enlaces = [
  { to: '/asesor', texto: inicio.asesor },
  { to: '/admin', texto: inicio.admin },
]

/** Entrada provisional; la landing la reemplaza en la fase 2. */
export function Inicio() {
  return (
    <PageShell titulo={inicio.titulo} className="max-w-720">
      <p className="mb-32 text-subheading text-slate">{inicio.descripcion}</p>
      <div className="flex flex-col gap-16 sm:flex-row">
        <ButtonLink to="/solicitud/inicio">{inicio.recorrer}</ButtonLink>
        <ButtonLink to="/componentes" variant="secondary">
          {inicio.componentes}
        </ButtonLink>
      </div>
      <nav aria-label={inicio.otrasVistas} className="mt-24 flex gap-24">
        {enlaces.map(({ to, texto }) => (
          <Link
            key={to}
            to={to}
            className="inline-flex min-h-44 items-center font-medium text-aqua-deep underline underline-offset-4"
          >
            {texto}
          </Link>
        ))}
      </nav>
    </PageShell>
  )
}
