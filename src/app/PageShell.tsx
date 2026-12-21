import { useEffect, useRef, type ReactNode } from 'react'
import { textos } from '../content/es-CO'
import { Logo } from '../ui/Logo'

interface PageShellProps {
  titulo: string
  /** Ancho máximo del contenido. */
  className?: string
  /** Lo que va a la derecha del encabezado, por ejemplo el indicador de pasos. */
  encabezado?: ReactNode
  /** Menú junto al logo (vistas internas). */
  menu?: ReactNode
  /** Botones que van junto al título. */
  acciones?: ReactNode
  /** Ancho del encabezado y del pie. */
  ancho?: string
  children: ReactNode
}

/** Encabezado, contenido y pie. Al cambiar de pantalla sube al inicio y lleva el foco al título. */
export function PageShell({
  titulo,
  className = 'max-w-1200',
  encabezado,
  menu,
  acciones,
  ancho = 'max-w-1200',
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
      <header className={`border-b border-pebble ${menu ? 'sticky top-0 z-30 bg-pure-white' : ''}`}>
        <div
          className={`mx-auto flex w-full flex-wrap items-center justify-between gap-x-32 gap-y-4 px-24 py-12 ${ancho}`}
        >
          <Logo />
          {/* En móvil el menú baja a su propia fila y se desliza de lado. */}
          {menu && (
            <div className="order-last -mx-24 w-[calc(100%+48px)] overflow-x-auto px-24 lg:order-none lg:mx-0 lg:mr-auto lg:w-auto lg:px-0">
              {menu}
            </div>
          )}
          {encabezado}
        </div>
      </header>
      <main className={`mx-auto flex w-full flex-1 flex-col px-24 pt-40 sm:pb-56 ${className}`}>
        <div className="mb-24 flex flex-wrap items-center justify-between gap-16">
          <h1 ref={tituloRef} tabIndex={-1} className="text-heading">
            {titulo}
          </h1>
          {acciones}
        </div>
        {children}
      </main>
      <footer className="border-t border-pebble">
        <p className={`mx-auto px-24 py-24 text-center text-caption text-ash ${ancho}`}>
          {textos.comun.avisoPrototipo}
        </p>
      </footer>
    </div>
  )
}
