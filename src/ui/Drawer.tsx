import type { ReactNode } from 'react'
import { Dialog as AriaDialog, Heading, Modal, ModalOverlay } from 'react-aria-components'
import { Cerrar, velo } from './Dialog'

interface DrawerProps {
  abierto: boolean
  onClose: () => void
  titulo: string
  /** Línea pequeña sobre el título, por ejemplo el número de la solicitud. */
  antetitulo?: string
  children: ReactNode
}

/**
 * Panel que entra desde la derecha y ocupa el 60 % de la pantalla (todo el ancho en móvil).
 * Lo de atrás no se mueve ni recibe clics: la lista y los filtros quedan donde estaban.
 */
export function Drawer({ abierto, onClose, titulo, antetitulo, children }: DrawerProps) {
  return (
    <ModalOverlay
      isOpen={abierto}
      isDismissable
      onOpenChange={(abrir) => !abrir && onClose()}
      className={velo}
    >
      <Modal className="fixed inset-y-0 right-0 flex w-full flex-col bg-mist-white text-kuota-navy outline-none data-entering:animate-panel-entrar data-exiting:animate-panel-salir lg:w-[60vw]">
        <AriaDialog className="flex h-full flex-col outline-none">
          <header className="flex items-start justify-between gap-16 border-b border-pebble bg-pure-white px-24 py-16 sm:px-32">
            <div className="min-w-0">
              {antetitulo && <p className="text-caption text-ash">{antetitulo}</p>}
              <Heading slot="title" className="truncate text-heading-sm">
                {titulo}
              </Heading>
            </div>
            <Cerrar onPress={onClose} className="-mr-8" />
          </header>
          <div className="flex-1 overflow-y-auto overscroll-contain px-24 py-24 sm:px-32">
            {children}
          </div>
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}
