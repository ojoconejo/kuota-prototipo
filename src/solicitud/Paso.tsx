import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { textos } from '../content/es-CO'
import { useEstado, useExpediente } from '../estado/expediente'
import { ContactoAsesor } from '../landing/ContactoAsesor'
import { correoOculto } from '../lib/enmascarar'
import { sumarDiasHabiles } from '../lib/calendario'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { Logo } from '../ui/Logo'
import { PanelRuta } from './PanelRuta'
import { Stepper } from '../ui/Stepper'
import { TextButton } from '../ui/TextButton'
import { pantallas, type Ruta } from './pantallas'
import { usePaso } from './usePaso'

const t = textos.solicitud.asistencia

function Guardar({ onClose }: { onClose: () => void }) {
  const { correo } = useExpediente().respuestas
  useEffect(() => {
    if (correo) {
      useEstado
        .getState()
        .enviar({ canal: 'correo', para: correoOculto(correo), texto: t.mensajeEnlace })
    }
  }, [correo])
  return (
    <Dialog title={t.guardado} onClose={onClose}>
      <p className="mb-24 text-slate">{correo ? t.enlace(correoOculto(correo)) : t.sinCorreo}</p>
      <Button onClick={onClose}>{textos.contactoAsesor.entendido}</Button>
    </Dialog>
  )
}

/** Pasa la solicitud al canal asistido: el asesor retoma desde donde va. */
function pedirAsesor() {
  useEstado.getState().editar(({ limiteContacto }) => ({
    canal: 'asistido',
    contactado: null,
    limiteContacto: limiteContacto ?? sumarDiasHabiles(new Date(), 1).toISOString(),
  }))
}

interface PasoProps {
  ruta: Ruta
  titulo: string
  intro?: ReactNode
  children?: ReactNode
  /** Texto del botón principal. Sin `onSubmit` no hay botón principal. */
  boton?: string
  onSubmit?: () => void
  /** Motivo por el que aún no se puede seguir. */
  falta?: string | false
  sinAtras?: boolean
  /** 'navy' cuando la pantalla ya tiene otro toque amarillo. */
  indicador?: 'yellow' | 'navy'
  /** Acciones que van junto al botón principal. */
  acciones?: ReactNode
}

/** Estructura común de las 17 pantallas: encabezado, título, contenido y botones. */
export function Paso({
  ruta,
  titulo,
  intro,
  children,
  boton = textos.comun.continuar,
  onSubmit,
  falta,
  sinAtras,
  indicador,
  acciones,
}: PasoProps) {
  const { atras } = usePaso(ruta)
  const { asesorAlLado, empresa } = useExpediente()
  const [dialogo, setDialogo] = useState<'guardar' | 'asesor' | null>(null)
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const pantalla = pantallas.find((p) => p.ruta === ruta)!
  // En pantallas grandes el formulario va en una tarjeta, con la ruta al lado.
  const ancho = pantalla.ancha ? 'max-w-720 lg:max-w-800' : 'max-w-560 lg:max-w-640'
  const cerrar = () => setDialogo(null)

  useEffect(() => {
    document.title = textos.comun.tituloPagina(titulo)
    window.scrollTo({ top: 0, behavior: 'instant' })
    tituloRef.current?.focus({ preventScroll: true })
  }, [titulo])

  return (
    <div className="flex min-h-dvh flex-col">
      <button
        type="button"
        onClick={() => tituloRef.current?.focus()}
        className="sr-only z-40 rounded-full bg-kuota-navy px-28 py-14 font-semibold text-mist-white focus:not-sr-only focus:absolute focus:top-8 focus:left-8"
      >
        {textos.comun.saltar}
      </button>
      {asesorAlLado && (
        <div className="flex flex-wrap items-center justify-center gap-x-16 bg-kuota-navy px-24 py-8 text-center text-body-sm text-mist-white">
          {t.franja(empresa?.razonSocial ?? t.empresaNueva)}
          <Link
            to="/asesor"
            className="inline-flex min-h-44 items-center underline underline-offset-4"
          >
            {t.salirAsistido}
          </Link>
        </div>
      )}
      <header className="border-b border-pebble">
        <div className="mx-auto flex w-full max-w-1200 flex-wrap items-center justify-between gap-x-24 px-24 py-12">
          <Logo />
          <Stepper current={pantalla.tramo} highlight={indicador} />
          <div className="flex gap-x-24 text-body-sm max-lg:basis-full max-lg:justify-between">
            <TextButton onClick={() => setDialogo('guardar')}>{t.guardar}</TextButton>
            <TextButton onClick={() => setDialogo('asesor')}>{t.asesor}</TextButton>
          </div>
        </div>
      </header>
      {/* En móvil el formulario no hace caja: así la barra queda pegada abajo, después del pie. */}
      <main className="flex flex-1 flex-col max-sm:contents lg:fondo-amanecer">
        <div className="flex flex-1 max-sm:contents lg:mx-auto lg:w-full lg:max-w-1200 lg:items-start lg:justify-center lg:gap-40 lg:px-24 lg:pt-40 lg:pb-56">
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              onSubmit?.()
            }}
            className={`mx-auto flex w-full flex-1 flex-col px-24 pt-40 pb-56 max-sm:contents lg:mx-0 lg:rounded-2xl lg:border lg:border-pebble lg:bg-pure-white lg:px-40 lg:pb-24 ${ancho}`}
          >
            <div className="flex flex-col gap-24 pb-40 max-sm:flex-1 max-sm:px-24 max-sm:pt-40">
              <div>
                <h1 ref={tituloRef} tabIndex={-1} className="text-heading">
                  {titulo}
                </h1>
                {intro && <div className="mt-8 text-slate">{intro}</div>}
              </div>
              {children}
            </div>
            {(onSubmit || acciones || !sinAtras) && (
              <div className="flex items-start justify-between gap-16 py-16 max-sm:sticky max-sm:bottom-0 max-sm:z-20 max-sm:order-last max-sm:border-t max-sm:border-pebble max-sm:bg-mist-white max-sm:px-24">
                {!sinAtras && (
                  <Button variant="secondary" onClick={atras} className="px-20! sm:px-28!">
                    {textos.comun.atras}
                  </Button>
                )}
                {acciones}
                {onSubmit && (
                  <Button
                    type="submit"
                    disabledReason={falta || undefined}
                    className="ml-auto max-sm:flex-1"
                  >
                    {boton}
                  </Button>
                )}
              </div>
            )}
          </form>
          <aside className="sticky top-24 hidden w-340 shrink-0 lg:block">
            <PanelRuta tramo={pantalla.tramo} />
          </aside>
        </div>
      </main>
      <footer className="border-t border-pebble">
        <p className="mx-auto max-w-1200 px-24 py-24 text-center text-caption text-ash">
          {textos.comun.avisoPrototipo}
        </p>
      </footer>
      {dialogo === 'guardar' && <Guardar onClose={cerrar} />}
      {dialogo === 'asesor' && <ContactoAsesor onClose={cerrar} onSent={pedirAsesor} />}
    </div>
  )
}

/** Aviso del proveedor caído, con las dos salidas que promete el texto. */
export function Reintento({ onRetry }: { onRetry: () => void }) {
  const i = textos.solicitud.identidad
  return (
    <Alert tone="warning" title={i.caido} role="alert">
      <p>{i.caidoTexto}</p>
      <TextButton onClick={onRetry}>{textos.solicitud.analisis.reintentar}</TextButton>
    </Alert>
  )
}
