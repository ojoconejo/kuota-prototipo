import { useEffect, useRef, type ReactNode } from 'react'
import { textos } from '../content/es-CO'
import { Logo } from '../ui/Logo'

interface PageShellProps {
  titulo: string
  /** Ancho máximo del contenido. */
  className?: string
  /** Lo que va junto al logo, por ejemplo el indicador de pasos. */
  encabezado?: ReactNode
  children: ReactNode
}

/** Encabezado, contenido y pie. Al cambiar de pantalla sube al inicio y lleva el foco al título. */
export function PageShell({
  titulo,
  className = 'max-w-1200',
  encabezado,
  children,
}: PageShellProps) {
  const tituloRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = textos.comun.tituloPagina(titulo)
    window.scrollTo(0, 0)
    tituloRef.current?.focus({ preventScroll: true })
  }, [titulo])

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Botón y no enlace: con HashRouter, un href="#contenido" cambiaría de ruta. */}
      <button
        type="button"
        onClick={() => tituloRef.current?.focus()}
        className="sr-only z-40 rounded-full bg-kuota-navy px-28 py-14 font-semibold text-mist-white focus:not-sr-only focus:absolute focus:top-8 focus:left-8"
      >
        {textos.comun.saltar}
      </button>
      <header className="border-b border-pebble">
        <div className="mx-auto flex w-full max-w-1200 flex-wrap items-center justify-between gap-x-24 gap-y-8 px-24 py-12">
          <Logo />
          {encabezado}
        </div>
      </header>
      <main className={`mx-auto flex w-full flex-1 flex-col px-24 pt-40 sm:pb-56 ${className}`}>
        <h1 ref={tituloRef} tabIndex={-1} className="mb-24 text-heading">
          {titulo}
        </h1>
        {children}
      </main>
      <footer className="border-t border-pebble">
        <p className="mx-auto max-w-1200 px-24 py-24 text-center text-caption text-ash">
          {textos.comun.avisoPrototipo}
        </p>
      </footer>
    </div>
  )
}
