import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { textos } from '../content/es-CO'

interface DialogProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** Ventana modal nativa: el navegador encierra el foco, cierra con Esc y lo devuelve al salir. */
export function Dialog({ title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  // Fuera del árbol: un diálogo con formulario puede abrirse desde otro formulario.
  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // React sí propaga eventos a través del portal.
      onSubmit={(event) => event.stopPropagation()}
      onClick={(event) => event.target === ref.current && onClose()}
      className="m-auto max-h-[90dvh] w-full max-w-[min(560px,calc(100vw-32px))] overflow-y-auto rounded-2xl bg-pure-white text-kuota-navy backdrop:bg-(--scrim-modal)"
    >
      <div className="p-24">
        <div className="mb-16 flex items-start justify-between gap-16">
          <h2 id={titleId} className="text-heading-sm">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={textos.comun.cerrar}
            className="-mt-8 -mr-8 flex size-44 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-aqua-mist"
          >
            <X aria-hidden size={20} strokeWidth={1.75} />
          </button>
        </div>
        {children}
      </div>
    </dialog>,
    document.body,
  )
}
