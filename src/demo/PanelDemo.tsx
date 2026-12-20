import { FlaskConical, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { textos } from '../content/es-CO'
import { useConfigVigente } from '../estado/configuracion'
import {
  VERSION_TEXTOS,
  expedienteActual,
  intentosRecientes,
  useEstado,
  useExpediente,
} from '../estado/expediente'
import { fechaHora } from '../lib/calendario'
import { nitCompleto } from '../lib/nit'
import type { Fallos } from '../services'
import { CODIGO_DEMO } from '../solicitud/codigo'
import { terminarEstudio } from '../solicitud/estudio'
import { puedeEmitir } from '../solicitud/oferta'
import { pantallas, rutaPermitida, type Ruta } from '../solicitud/pantallas'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Checkbox } from '../ui/Checkbox'
import { Select } from '../ui/Field'
import { PillOptions } from '../ui/PillOptions'
import { TextButton } from '../ui/TextButton'
import { completarHasta, escenarios, expedienteDe } from './escenarios'
import { reiniciarDemo, useDemo } from './estado'

const t = textos.demo

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-12 border-t border-dashed border-field pt-16">
      <h3 className="font-sans text-body-sm font-semibold">{titulo}</h3>
      {children}
    </section>
  )
}

function Escenarios() {
  const navigate = useNavigate()
  const { escenario } = useExpediente()
  const [saltando, setSaltando] = useState(false)

  const elegir = (id: string) => {
    const datos = escenarios.find((e) => e.id === id)
    if (!datos) return
    useEstado.getState().abrir(expedienteDe(datos))
    useEstado.setState({ intentos: [] })
    void navigate('/solicitud/inicio')
  }

  const saltar = async (ruta: Ruta) => {
    setSaltando(true)
    const actual = expedienteActual()
    // Sin escenario ni datos propios, el salto usa el primero.
    const base = actual.respuestas.correo ? actual : expedienteDe(escenarios[0]!)
    const listo = await completarHasta(base, ruta)
    useEstado.getState().abrir(listo)
    setSaltando(false)
    void navigate(`/solicitud/${rutaPermitida(listo, ruta)}`)
  }

  return (
    <>
      <Seccion titulo={t.escenarios}>
        <p className="text-caption text-ash">{t.escenariosAyuda}</p>
        <ul className="flex flex-col gap-4">
          {escenarios.map(({ id, nit }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={escenario === id}
                onClick={() => elegir(id)}
                className="flex min-h-44 w-full cursor-pointer items-center justify-between gap-8 rounded-xl border border-pebble px-12 text-left text-body-sm hover:bg-aqua-mist aria-pressed:border-aqua aria-pressed:bg-aqua-mist"
              >
                <span className="font-medium">{t.nombres[id]}</span>
                <span className="text-caption text-ash tabular-nums">{nitCompleto(nit)}</span>
              </button>
            </li>
          ))}
        </ul>
      </Seccion>
      <Seccion titulo={t.saltar}>
        <Select
          label={t.elegirPantalla}
          hint={t.saltarAyuda}
          placeholder={t.elegirPantalla}
          value=""
          disabled={saltando}
          options={pantallas.map(({ ruta }) => ({ value: ruta, label: t.pantallas[ruta] }))}
          onChange={(event) => event.target.value && void saltar(event.target.value as Ruta)}
        />
      </Seccion>
    </>
  )
}

function Acciones() {
  const { hitos, demorado, autorizacionEnviada, autorizaciones } = useExpediente()
  const { editar } = useEstado.getState()
  const enEstudio = Boolean(hitos.estudio) && !hitos.decision
  const esperaAutorizacion = autorizacionEnviada && !autorizaciones.centrales
  return (
    <Seccion titulo={t.acciones}>
      {enEstudio && (
        <>
          <Button onClick={() => terminarEstudio()}>{t.avanzar}</Button>
          {!demorado && (
            <Button variant="secondary" onClick={() => editar({ demorado: true })}>
              {t.trabar}
            </Button>
          )}
        </>
      )}
      {esperaAutorizacion && (
        <Button
          onClick={() => {
            const aceptada = { fecha: new Date().toISOString(), version: VERSION_TEXTOS }
            editar({ autorizaciones: { centrales: aceptada, datos: aceptada } })
          }}
        >
          {t.aceptar}
        </Button>
      )}
      {!enEstudio && !esperaAutorizacion && (
        <p className="text-caption text-ash">{t.sinAcciones}</p>
      )}
    </Seccion>
  )
}

function Datos() {
  const { modo, fallos, cambiar } = useDemo()
  const intentos = useEstado((estado) => estado.intentos)
  return (
    <>
      <Seccion titulo={t.datos}>
        <PillOptions
          legend={t.datosAyuda}
          name="modo-datos"
          options={[
            { value: 'hybrid', label: t.hibrido },
            { value: 'mock', label: t.simulados },
          ]}
          value={modo}
          onChange={(valor) => cambiar({ modo: valor as typeof modo })}
        />
        <p className="text-caption text-ash">{t.intentos(intentosRecientes(intentos).length)}</p>
      </Seccion>
      <Seccion titulo={t.fallos}>
        <div>
          {(Object.keys(t.fallosLista) as (keyof Fallos)[]).map((clave) => (
            <Checkbox
              key={clave}
              label={t.fallosLista[clave]}
              checked={fallos[clave]}
              onChange={(event) =>
                cambiar({ fallos: { ...fallos, [clave]: event.target.checked } })
              }
            />
          ))}
        </div>
      </Seccion>
    </>
  )
}

function Mensajes() {
  const mensajes = useEstado((estado) => estado.mensajes)
  return (
    <Seccion titulo={t.mensajes}>
      {mensajes.length === 0 && <p className="text-caption text-ash">{t.sinMensajes}</p>}
      <ul className="flex flex-col gap-8">
        {mensajes.slice(0, 12).map(({ id, canal, para, texto, fecha }) => (
          <li key={id} className="rounded-xl bg-aqua-mist p-12 text-body-sm">
            <p className="text-caption text-ash">
              {t.canales[canal]} · {t.para(para)} · {fechaHora(new Date(fecha))}
            </p>
            <p>{texto}</p>
          </li>
        ))}
      </ul>
    </Seccion>
  )
}

export function PanelDemo() {
  const navigate = useNavigate()
  const enSolicitud = useLocation().pathname.startsWith('/solicitud')
  const { oculto, cambiar } = useDemo()
  const [abierto, setAbierto] = useState(false)
  const boton = useRef<HTMLButtonElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const config = useConfigVigente()

  useEffect(() => {
    const alTeclear = (event: KeyboardEvent) => {
      const destino = event.target as HTMLElement
      if (
        destino.closest('input, select, textarea') ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return
      }
      if (event.key.toLowerCase() === 'd') {
        setAbierto(false)
        useDemo.setState((estado) => ({ oculto: !estado.oculto }))
      }
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [])

  useEffect(() => {
    if (abierto) titulo.current?.focus()
  }, [abierto])

  if (oculto) return null
  if (!abierto) {
    return (
      <button
        ref={boton}
        type="button"
        onClick={() => setAbierto(true)}
        // En móvil queda por encima de la barra fija de botones.
        className={`fixed left-16 z-50 flex min-h-44 cursor-pointer items-center gap-8 rounded-full border border-dashed border-field bg-pure-white px-16 text-body-sm font-medium sm:bottom-16 ${enSolicitud ? 'bottom-136' : 'bottom-16'}`}
      >
        <FlaskConical aria-hidden size={16} strokeWidth={1.75} />
        {t.abrir}
      </button>
    )
  }

  const cerrar = () => {
    setAbierto(false)
    requestAnimationFrame(() => boton.current?.focus())
  }
  return (
    <aside
      aria-labelledby="titulo-demo"
      onKeyDown={(event) => event.key === 'Escape' && cerrar()}
      className="fixed inset-y-0 left-0 z-50 flex w-full max-w-360 flex-col gap-16 overflow-y-auto border-r border-dashed border-field bg-pure-white p-16"
    >
      <div className="flex items-center justify-between">
        <h2 id="titulo-demo" ref={titulo} tabIndex={-1} className="font-sans text-body font-bold">
          {t.titulo}
        </h2>
        <button
          type="button"
          aria-label={textos.comun.cerrar}
          onClick={cerrar}
          className="flex size-44 cursor-pointer items-center justify-center rounded-full hover:bg-aqua-mist"
        >
          <X aria-hidden size={20} strokeWidth={1.75} />
        </button>
      </div>
      <p className="text-caption text-ash">{t.nota}</p>
      <p className="flex items-center justify-between rounded-xl bg-navy-tint px-16 py-12 text-body-sm">
        {t.codigo}
        <strong className="font-display text-subheading tabular-nums">{CODIGO_DEMO}</strong>
      </p>
      {!puedeEmitir(config) && (
        <Alert tone="error" title={t.usuraVencida}>
          {t.usuraVencidaTexto}
        </Alert>
      )}
      <Acciones />
      <Escenarios />
      <Mensajes />
      <Datos />
      <Seccion titulo={t.vistas}>
        <nav aria-label={t.vistas} className="flex gap-24 text-body-sm">
          {[
            { to: '/asesor', texto: t.asesor },
            { to: '/admin', texto: t.admin },
          ].map(({ to, texto }) => (
            <Link
              key={to}
              to={to}
              className="inline-flex min-h-44 items-center font-medium text-aqua-deep underline underline-offset-4"
            >
              {texto}
            </Link>
          ))}
        </nav>
      </Seccion>
      <Seccion titulo={t.supuestos}>
        <ul className="flex list-disc flex-col gap-4 pl-16 text-caption text-slate">
          {t.supuestosLista.map((supuesto) => (
            <li key={supuesto}>{supuesto}</li>
          ))}
        </ul>
      </Seccion>
      <TextButton
        className="text-body-sm"
        onClick={() => {
          useEstado.getState().reiniciar()
          reiniciarDemo()
          cambiar({ oculto: false })
          void navigate('/')
        }}
      >
        {t.reiniciar}
      </TextButton>
    </aside>
  )
}
