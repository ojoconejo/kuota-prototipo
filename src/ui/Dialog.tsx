import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Dialog as AriaDialog, Heading, Modal, ModalOverlay } from 'react-aria-components'
import { textos } from '../content/es-CO'

/** Velo azul noche al 50 %: el fondo queda inerte mientras haya algo abierto encima. */
export const velo =
  'fixed inset-0 z-50 bg-kuota-navy/50 data-entering:animate-velo-entrar data-exiting:animate-velo-salir'

export function Cerrar({ onPress, className = '' }: { onPress: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={textos.comun.cerrar}
      className={`flex size-44 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-aqua-mist ${className}`}
    >
      <X aria-hidden size={20} strokeWidth={1.75} />
    </button>
  )
}

interface DialogProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * Ventana modal de React Aria: encierra el foco, cierra con Esc o con un clic en el velo
 * y devuelve el foco al salir. Se puede abrir encima de un panel lateral.
 */
export function Dialog({ title, onClose, children }: DialogProps) {
  return (
    <ModalOverlay
      isOpen
      isDismissable
      onOpenChange={(abierta) => !abierta && onClose()}
      className={`${velo} flex items-center justify-center p-16`}
    >
      <Modal className="max-h-[90dvh] w-full max-w-560 overflow-y-auto rounded-2xl bg-pure-white text-kuota-navy data-entering:animate-entrar">
        <AriaDialog className="p-24 outline-none">
          {/* React sí propaga eventos a través del portal: un formulario aquí no envía el de atrás. */}
          <div onSubmit={(event) => event.stopPropagation()}>
            <div className="mb-16 flex items-start justify-between gap-16">
              <Heading slot="title" className="text-heading-sm">
                {title}
              </Heading>
              <Cerrar onPress={onClose} className="-mt-8 -mr-8" />
            </div>
            {children}
          </div>
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}
