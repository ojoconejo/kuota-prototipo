import { textos } from '../content/es-CO'
import { ButtonLink } from '../ui/Button'
import { PageShell } from './PageShell'

export function NoEncontrada() {
  return (
    <PageShell titulo={textos.noEncontrada.titulo} className="max-w-560">
      <p className="mb-32 text-slate">{textos.noEncontrada.descripcion}</p>
      <ButtonLink to="/" className="self-start">
        {textos.noEncontrada.volver}
      </ButtonLink>
    </PageShell>
  )
}
