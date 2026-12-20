import type { ReactNode } from 'react'
import { PageShell } from '../app/PageShell'
import { Stepper } from '../ui/Stepper'
import type { Pantalla } from './pantallas'

interface SolicitudLayoutProps {
  pantalla: Pantalla
  titulo: string
  children: ReactNode
  /** Botones de la pantalla: el principal de último. En móvil quedan fijos abajo. */
  acciones: ReactNode
}

export function SolicitudLayout({ pantalla, titulo, children, acciones }: SolicitudLayoutProps) {
  return (
    <PageShell
      titulo={titulo}
      className={pantalla.ancha ? 'max-w-720' : 'max-w-560'}
      encabezado={<Stepper current={pantalla.tramo} />}
    >
      {children}
      <div className="sticky bottom-0 z-20 -mx-24 mt-auto flex items-center justify-between gap-16 border-t border-pebble bg-mist-white px-24 py-16 sm:static sm:mx-0 sm:mt-40 sm:border-0 sm:px-0">
        {acciones}
      </div>
    </PageShell>
  )
}
