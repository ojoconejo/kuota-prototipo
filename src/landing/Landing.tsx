import {
  ArrowUpRight,
  Banknote,
  Building2,
  CalendarClock,
  Check,
  CircleCheck,
  Clock,
  FileCheck,
  Gauge,
  Landmark,
  IdCard,
  MailCheck,
  MessageCircleOff,
  Plus,
  Quote,
  ScanFace,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { textos } from '../content/es-CO'
import { useConfigVigente } from '../estado/configuracion'
import { formatoPorcentaje } from '../lib/dinero'
import { menosMovimiento, useEnVista } from '../lib/movimiento'
import { techoTasa } from '../motor/configuracion'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'
import { TextButton } from '../ui/TextButton'
import { Barra } from './Barra'
import { empezarSolicitud } from './empezar'
import { Simulador } from './Simulador'

// Trae la validación de formularios, que la primera vista no necesita.
const ContactoAsesor = lazy(() =>
  import('./ContactoAsesor').then((modulo) => ({ default: modulo.ContactoAsesor })),
)

const t = textos.landing
const foto = (nombre: string) => `${import.meta.env.BASE_URL}photos/${nombre}.webp`
const retraso = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` })

interface SeccionProps {
  id?: string
  titulo?: string
  fondo?: string
  children: ReactNode
}

function Seccion({ id, titulo, fondo = '', children }: SeccionProps) {
  return (
    <section id={id} className={`relative py-80 lg:py-128 ${fondo}`}>
      <div className="relative mx-auto max-w-1200 px-24">
        {titulo && (
          <h2
            tabIndex={-1}
            className="mx-auto mb-48 max-w-800 text-center text-heading-lg lg:mb-64 lg:text-display"
          >
            {titulo}
          </h2>
        )}
        {children}
      </div>
    </section>
  )
}

/** Ícono dentro de su baldosa de color: el mismo trazo en toda la página. */
function Baldosa({
  icono: Icon,
  tono = 'bg-aqua-mist text-aqua-deep',
}: {
  icono: LucideIcon
  tono?: string
}) {
  return (
    <span className={`flex size-44 shrink-0 items-center justify-center rounded-xl ${tono}`}>
      <Icon aria-hidden size={22} strokeWidth={1.75} />
    </span>
  )
}

/** Las barras del logo en pequeño: acompañan el antetítulo y el cierre. */
function Barras({ className = '', crecer }: { className?: string; crecer?: boolean }) {
  const barra = `w-[0.28em] origin-bottom rounded-full ${crecer ? 'animate-crecer' : ''}`
  return (
    <span aria-hidden className={`flex h-[1em] items-end gap-[0.14em] ${className}`}>
      <span className={`h-[40%] bg-aqua ${barra}`} style={retraso(500)} />
      <span className={`h-[70%] bg-aqua ${barra}`} style={retraso(650)} />
      <span className={`h-full bg-signal-yellow ${barra}`} style={retraso(800)} />
    </span>
  )
}

function Titulo() {
  const { titulo, destacado } = t.heroe
  const [antes, despues] = titulo.split(destacado)
  return (
    <h1
      className="mt-20 animate-subir text-[44px] leading-[1.05] tracking-[-1.2px] sm:text-display lg:text-[76px] lg:leading-[1.02] lg:tracking-[-2.2px]"
      style={retraso(80)}
    >
      {antes}
      <em className="text-aqua">{destacado}</em>
      {despues}
    </h1>
  )
}

function Heroe({ onCupo }: { onCupo: () => void }) {
  const navigate = useNavigate()
  return (
    <section className="relative isolate overflow-hidden bg-kuota-navy text-mist-white">
      <img
        src={foto('agro-1872')}
        srcSet={`${foto('agro-960')} 960w, ${foto('agro-1872')} 1872w`}
        sizes="100vw"
        width={1872}
        height={1248}
        alt={t.heroe.foto}
        // React 18 solo conoce el atributo en minúsculas.
        {...{ fetchpriority: 'high' }}
        className="absolute inset-0 -z-20 size-full animate-acercar object-cover object-[70%_35%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-(image:--velo-heroe-movil) lg:bg-(image:--velo-heroe)"
      />
      <div aria-hidden className="absolute inset-0 -z-10 grano" />
      <div className="mx-auto flex min-h-[min(100svh,860px)] max-w-1200 flex-col justify-end px-24 pt-136 pb-72 lg:justify-center lg:pb-96">
        <div className="max-w-680">
          <p className="inline-flex animate-subir items-center gap-10 rounded-full border border-mist-white/30 py-6 pr-14 pl-12 text-caption font-semibold tracking-[0.08em] uppercase">
            <Barras className="text-[14px]" />
            {t.heroe.antetitulo}
          </p>
          <Titulo />
          <p
            className="mt-24 max-w-560 animate-subir text-subheading text-mist-white/90"
            style={retraso(160)}
          >
            {t.heroe.subtitulo}
          </p>
          <div
            className="mt-32 flex animate-subir flex-col gap-12 sm:flex-row"
            style={retraso(240)}
          >
            <Button size="lg" flecha onClick={onCupo}>
              {t.heroe.boton}
            </Button>
            <Button size="lg" variant="ghost" onClick={() => void navigate('/?ir=simulador')}>
              {t.heroe.simular}
            </Button>
          </div>
          <ul className="mt-28 flex animate-subir flex-wrap gap-x-20 gap-y-8" style={retraso(320)}>
            {t.heroe.fichas.map((ficha) => (
              <li key={ficha} className="flex items-center gap-8 text-body-sm text-mist-white/90">
                <span className="flex size-20 items-center justify-center rounded-full bg-aqua/20 text-aqua">
                  <Check aria-hidden size={13} strokeWidth={3} />
                </span>
                {ficha}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/** Lo que da confianza, bajo la foto: el dato centrado y tres sellos con su ícono encima. */
function Confianza() {
  const [ref, visto] = useEnVista<HTMLUListElement>()
  const sellos = [
    { icono: FileCheck, tono: 'bg-linear-to-br from-aqua to-aqua-deep text-kuota-navy' },
    { icono: ShieldCheck, tono: 'bg-linear-to-br from-signal-yellow to-aqua text-kuota-navy' },
    { icono: Landmark, tono: 'bg-linear-to-br from-kuota-navy to-aqua-deep text-aqua' },
  ]
  return (
    <section className="bg-pure-white py-80 lg:py-112">
      <div className="mx-auto flex max-w-1200 flex-col items-center gap-48 px-24 text-center lg:gap-64">
        <h2 className="max-w-800 text-heading-lg lg:text-display">{t.credibilidad.dato}</h2>
        <ul ref={ref} className="grid w-full max-w-960 gap-40 sm:grid-cols-3 sm:gap-32">
          {t.credibilidad.sellos.map((sello, i) => {
            const { icono: Icon, tono } = sellos[i]!
            return (
              <li
                key={sello}
                className={`flex flex-col items-center gap-20 ${visto ? 'animate-subir' : 'opacity-0'}`}
                style={retraso(i * 140)}
              >
                <span
                  aria-hidden
                  className={`flex size-88 items-center justify-center rounded-2xl-2 ${tono}`}
                >
                  <Icon size={40} strokeWidth={1.6} />
                </span>
                <span className="max-w-240 text-subheading font-semibold text-balance">
                  {sello}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

const chip = 'rounded-full px-10 py-2 text-caption font-semibold'

function PiezaPapeles({ visto }: { visto: boolean }) {
  const { papeles } = t.empatia.piezas
  return (
    <ul className="flex flex-col gap-8">
      {papeles.map(({ nombre, estado }, i) => {
        const falta = i === papeles.length - 1
        return (
          <li
            key={nombre}
            className={`flex items-center justify-between gap-12 rounded-xl border bg-pure-white px-12 py-10 text-body-sm ${
              falta ? 'border-signal-yellow' : 'border-pebble'
            } ${visto ? 'animate-subir' : 'opacity-0'}`}
            style={retraso(i * 140)}
          >
            <span className="flex min-w-0 items-center gap-8 font-medium">
              {falta ? (
                <Clock aria-hidden size={16} strokeWidth={2} className="shrink-0 text-warning" />
              ) : (
                <CircleCheck
                  aria-hidden
                  size={16}
                  strokeWidth={2}
                  className="shrink-0 text-aqua-deep"
                />
              )}
              <span className="truncate">{nombre}</span>
            </span>
            <span
              className={`${chip} shrink-0 ${falta ? 'bg-warning-bg text-warning' : 'bg-aqua-mist text-info'}`}
            >
              {estado}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function PiezaSeguimiento({ visto }: { visto: boolean }) {
  const { seguimiento, vasAqui } = t.empatia.piezas
  return (
    <div className="rounded-xl border border-pebble bg-pure-white p-16">
      <div className="relative mx-8 mt-8 mb-12 h-4 rounded-full bg-pebble">
        <span
          className={`absolute inset-y-0 left-0 w-[33%] origin-left rounded-full bg-aqua transition-transform duration-1000 ease-out ${
            visto ? 'scale-x-100' : 'scale-x-0'
          }`}
        />
        {seguimiento.map((paso, i) => (
          <span
            key={paso}
            className={`absolute top-1/2 size-14 -translate-1/2 rounded-full border-[3px] border-pure-white ${
              i <= 1 ? 'bg-aqua' : 'bg-pebble'
            }`}
            style={{ left: `${(i / (seguimiento.length - 1)) * 100}%` }}
          >
            {i === 1 && <span className="absolute -inset-4 animate-ping rounded-full bg-aqua/40" />}
          </span>
        ))}
      </div>
      <ol className="grid grid-cols-4 text-center text-caption text-slate">
        {seguimiento.map((paso, i) => (
          <li key={paso} className={i === 1 ? 'font-semibold text-kuota-navy' : ''}>
            {paso}
          </li>
        ))}
      </ol>
      <p className="mt-16 flex items-center justify-center gap-6 text-caption font-semibold text-aqua-deep">
        <span className="size-6 rounded-full bg-aqua" />
        {vasAqui}
      </p>
    </div>
  )
}

function PiezaPorAhora({ visto }: { visto: boolean }) {
  const { porAhora, mejorar, volver } = t.empatia.piezas
  return (
    <div className="flex flex-col gap-10 rounded-xl border border-pebble bg-pure-white p-16">
      <p className={`${chip} self-start bg-navy-tint text-kuota-navy`}>{porAhora}</p>
      <ul className="flex flex-col gap-8">
        {mejorar.map((punto, i) => (
          <li
            key={punto}
            className={`flex items-center gap-8 text-body-sm font-medium ${visto ? 'animate-subir' : 'opacity-0'}`}
            style={retraso(200 + i * 160)}
          >
            <ArrowUpRight
              aria-hidden
              size={16}
              strokeWidth={2}
              className="shrink-0 text-aqua-deep"
            />
            {punto}
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-center gap-8 rounded-xl bg-aqua-mist px-12 py-8 text-caption font-semibold text-info">
        <CalendarClock aria-hidden size={16} strokeWidth={2} className="shrink-0" />
        {volver}
      </p>
    </div>
  )
}

function Empatia() {
  const [ref, visto] = useEnVista<HTMLUListElement>()
  const piezas = [
    { Pieza: PiezaPapeles, fondo: 'bg-aqua-mist' },
    { Pieza: PiezaSeguimiento, fondo: 'bg-navy-tint' },
    { Pieza: PiezaPorAhora, fondo: 'bg-warning-bg' },
  ]
  return (
    <Seccion titulo={t.empatia.titulo}>
      <ul ref={ref} className="grid gap-24 md:grid-cols-3">
        {t.empatia.tarjetas.map(({ miedo, respuesta }, i) => {
          const { Pieza, fondo } = piezas[i]!
          return (
            <li
              key={miedo}
              className="flex flex-col rounded-2xl border border-pebble bg-pure-white p-8"
            >
              {/* Ilustra con la interfaz lo que dice el texto: los lectores de pantalla leen el texto. */}
              <div
                aria-hidden
                className={`flex min-h-232 flex-col justify-center rounded-xl p-20 ${fondo}`}
              >
                <Pieza visto={visto} />
              </div>
              <div className="flex flex-col gap-8 p-16 pt-20">
                <h3 className="text-subheading">{miedo}</h3>
                <p className="text-slate">{respuesta}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </Seccion>
  )
}

function ComoFunciona() {
  const [ref, visto] = useEnVista<HTMLOListElement>()
  const iconos = [Building2, Gauge, ScanFace, Banknote]
  const { lista } = t.pasos
  return (
    <Seccion id="como-funciona" titulo={t.pasos.titulo} fondo="bg-pure-white">
      <ol ref={ref} className="relative grid gap-y-40 lg:grid-cols-4 lg:gap-x-32">
        {/* La línea de avance se llena una vez, de paso en paso, cuando la sección aparece. */}
        <span
          aria-hidden
          className="absolute top-36 bottom-36 left-35 w-2 bg-pebble lg:top-35 lg:right-[12.5%] lg:bottom-auto lg:left-[12.5%] lg:h-2 lg:w-auto"
        >
          <span
            className={`block size-full origin-top bg-aqua transition-transform duration-[1600ms] ease-out lg:origin-left ${
              visto ? 'scale-100' : 'max-lg:scale-y-0 lg:scale-x-0'
            }`}
          />
        </span>
        {lista.map((paso, i) => {
          const { titulo, tiempo } = paso
          const Icon = iconos[i]!
          return (
            <li
              key={titulo}
              className="relative flex gap-20 lg:flex-col lg:items-center lg:text-center"
            >
              <span
                aria-hidden
                className={`relative flex size-72 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-500 ${
                  visto
                    ? 'border-aqua bg-kuota-navy text-aqua'
                    : 'border-pebble bg-pure-white text-field'
                }`}
                style={{ transitionDelay: visto ? `${i * 400}ms` : '0ms' }}
              >
                <Icon size={33} strokeWidth={1.6} />
                <span className="absolute -top-4 -right-4 flex size-28 items-center justify-center rounded-full bg-aqua font-display text-body-sm font-bold text-kuota-navy">
                  {i + 1}
                </span>
              </span>
              <div className="pt-12 lg:pt-16">
                <h3 className="text-subheading">{titulo}</h3>
                <p className="mt-8 inline-flex items-center gap-6 rounded-full bg-aqua-mist px-10 py-2 text-body-sm font-medium text-info">
                  <Clock aria-hidden size={14} strokeWidth={2} />
                  {tiempo}
                </p>
                {'nota' in paso && <p className="mt-8 text-body-sm text-slate">{paso.nota}</p>}
              </div>
            </li>
          )
        })}
      </ol>
      <p className="mt-56 text-center text-slate">{t.pasos.nota}</p>
    </Seccion>
  )
}

function PiezaMinutos() {
  const { listo, minutos } = t.beneficios.piezas
  return (
    <div className="flex w-full max-w-320 items-end justify-between rounded-xl border border-pebble bg-pure-white p-20">
      <div>
        <p className="text-caption text-ash">{listo}</p>
        <p className="mt-8 inline-flex items-center gap-6 rounded-full bg-aqua-mist px-10 py-2 text-caption font-semibold text-info">
          <Clock aria-hidden size={14} strokeWidth={2} />
          {minutos}
        </p>
      </div>
      <span className="flex h-64 items-end gap-6">
        {['h-[40%]', 'h-[70%]', 'h-full'].map((alto, i) => (
          <span
            key={alto}
            className={`w-14 origin-bottom animate-armar rounded-full ${alto} ${i === 2 ? 'bg-signal-yellow' : 'bg-aqua'}`}
            style={retraso(i * 180)}
          />
        ))}
      </span>
    </div>
  )
}

function PiezaCobros() {
  const { mes, cobros, pago } = t.beneficios.piezas
  const dias = Array.from({ length: 14 }, (_, i) => i + 8)
  return (
    <div className="w-full max-w-320 rounded-xl border border-pebble bg-pure-white p-16">
      <p className="mb-12 font-display text-body font-bold">{mes}</p>
      <div className="grid grid-cols-7 gap-4 text-center text-caption tabular-nums">
        {dias.map((dia) => (
          <span
            key={dia}
            className={`flex h-28 items-center justify-center rounded-checkbox ${
              dia === 12
                ? 'bg-aqua font-semibold text-kuota-navy'
                : dia === 15
                  ? 'bg-signal-yellow font-semibold text-kuota-navy'
                  : 'text-slate'
            }`}
          >
            {dia}
          </span>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap gap-x-12 gap-y-4 text-caption text-slate">
        <span className="flex items-center gap-6">
          <span className="size-8 rounded-full bg-aqua" />
          {cobros}
        </span>
        <span className="flex items-center gap-6">
          <span className="size-8 rounded-full bg-signal-yellow" />
          {pago}
        </span>
      </div>
    </div>
  )
}

function PiezaCostos() {
  const { costos, antesDeFirmar } = t.beneficios.piezas
  return (
    <div className="w-full max-w-320 rounded-xl border border-pebble bg-pure-white p-16">
      <ul className="flex flex-col">
        {costos.map((costo, i) => (
          <li
            key={costo}
            className={`flex items-center justify-between gap-12 py-8 text-body-sm ${
              i === costos.length - 1 ? 'mt-4 border-t border-pebble pt-12 font-semibold' : ''
            }`}
          >
            {costo}
            <CircleCheck aria-hidden size={16} strokeWidth={2} className="text-aqua-deep" />
          </li>
        ))}
      </ul>
      <p className={`${chip} mt-8 inline-block bg-aqua-mist text-info`}>{antesDeFirmar}</p>
    </div>
  )
}

function PiezaAsesor() {
  const { asesora, mensaje } = t.beneficios.piezas
  return (
    <div className="flex w-full max-w-320 flex-col gap-10">
      <p className="flex items-center gap-8 text-caption font-semibold">
        <span className="flex size-32 items-center justify-center rounded-full bg-kuota-navy font-display text-body-sm text-aqua">
          {asesora[0]}
        </span>
        {asesora}
      </p>
      <p className="rounded-2xl rounded-tl-checkbox border border-pebble bg-pure-white px-16 py-12 text-body-sm">
        {mensaje}
      </p>
      <span className="flex gap-4 self-start rounded-full border border-pebble bg-pure-white px-12 py-10">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-6 animate-bounce rounded-full bg-field"
            style={retraso(i * 150)}
          />
        ))}
      </span>
    </div>
  )
}

function Beneficios() {
  // Dos anchas y dos angostas, cruzadas: la retícula no se lee como cuatro tarjetas iguales.
  const tarjetas = [
    { Pieza: PiezaMinutos, fondo: 'fondo-pieza-aqua', ancha: true },
    { Pieza: PiezaCobros, fondo: 'fondo-pieza-sol', ancha: false },
    { Pieza: PiezaCostos, fondo: 'fondo-pieza-noche', ancha: false },
    { Pieza: PiezaAsesor, fondo: 'fondo-pieza-aqua', ancha: true },
  ]
  return (
    <Seccion titulo={t.beneficios.titulo} fondo="bg-pure-white">
      <ul className="grid gap-24 md:grid-cols-2 lg:grid-cols-12">
        {t.beneficios.tarjetas.map(({ titulo, texto }, i) => {
          const { Pieza, fondo, ancha } = tarjetas[i]!
          return (
            <li
              key={titulo}
              className={`flex flex-col overflow-hidden rounded-2xl border border-pebble bg-pure-white ${
                ancha ? 'lg:col-span-7 lg:flex-row-reverse' : 'lg:col-span-5'
              }`}
            >
              <div
                aria-hidden
                className={`flex min-h-240 items-center justify-center p-24 ${fondo} ${ancha ? 'lg:w-[52%]' : ''}`}
              >
                <Pieza />
              </div>
              <div
                className={`flex flex-1 flex-col gap-8 p-24 lg:p-32 ${ancha ? 'justify-center' : 'justify-end'}`}
              >
                <h3 className="text-heading-sm">{titulo}</h3>
                <p className="text-slate">{texto}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </Seccion>
  )
}

function Seguridad() {
  const iconos = [IdCard, Banknote, MailCheck, MessageCircleOff]
  return (
    <section
      id="seguridad"
      className="relative isolate overflow-hidden fondo-noche py-96 text-mist-white lg:py-128"
    >
      <div aria-hidden className="absolute inset-0 -z-10 patron-barras animate-patron-subir" />
      <div aria-hidden className="absolute inset-0 -z-10 grano" />
      <div className="mx-auto max-w-1200 px-24">
        <h2 tabIndex={-1} className="mb-48 text-center text-heading-lg lg:mb-64 lg:text-display">
          {t.seguridad.titulo}
        </h2>
        <ul className="mx-auto grid max-w-960 gap-16 md:grid-cols-2">
          {t.seguridad.promesas.map((promesa, i) => (
            <li
              key={promesa}
              className="flex items-start gap-16 rounded-2xl border border-mist-white/12 bg-mist-white/4 p-24 text-subheading transition-colors duration-200 hover:border-aqua/50 hover:bg-mist-white/6"
            >
              <Baldosa icono={iconos[i]!} tono="bg-aqua/15 text-aqua" />
              <span className="pt-8">{promesa}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** La última palabra del título: cambia cada 4 segundos, letra por letra. */
function PalabraQueCambia() {
  const { palabras } = t.requisitos
  const [ref, visto] = useEnVista<HTMLSpanElement>()
  const [indice, setIndice] = useState(0)
  const [cambio, setCambio] = useState(false)

  useEffect(() => {
    if (!visto || menosMovimiento()) return
    const reloj = window.setInterval(() => {
      setCambio(true)
      setIndice((actual) => (actual + 1) % palabras.length)
    }, 4000)
    return () => window.clearInterval(reloj)
  }, [visto, palabras.length])

  const palabra = palabras[indice]!
  return (
    <span ref={ref} key={palabra} className="block text-aqua-deep italic">
      {[...palabra].map((letra, i) => (
        <span
          key={i}
          className={`inline-block ${cambio ? 'animate-letra' : ''}`}
          style={retraso(i * 45)}
        >
          {letra}
        </span>
      ))}
    </span>
  )
}

function Requisitos({ onAsesor }: { onAsesor: () => void }) {
  return (
    <Seccion fondo="bg-pure-white">
      <div className="grid items-center gap-48 lg:grid-cols-2 lg:gap-80">
        <div className="group relative overflow-hidden rounded-2xl">
          <img
            src={foto('mecanico-1200')}
            srcSet={`${foto('mecanico-700')} 700w, ${foto('mecanico-1200')} 1200w`}
            sizes="(min-width: 1024px) 560px, 100vw"
            width={1200}
            height={800}
            loading="lazy"
            alt={t.requisitos.foto}
            className="aspect-4/3 w-full object-cover object-[30%_center] transition-transform duration-700 ease-out group-hover:scale-103"
          />
        </div>
        <div>
          <h2 className="mb-32 text-heading-lg lg:text-display">
            {/* El lector de pantalla oye el título fijo; la palabra que cambia es solo visual. */}
            <span className="sr-only">{t.requisitos.titulo}</span>
            <span aria-hidden>
              {t.requisitos.titulo.replace(t.requisitos.palabra, '')}
              <PalabraQueCambia />
            </span>
          </h2>
          <ul className="flex flex-col gap-12">
            {t.requisitos.lista.map((requisito) => (
              <li
                key={requisito}
                className="flex items-center gap-16 rounded-xl border border-pebble px-16 py-14 text-subheading font-medium"
              >
                <span className="flex size-28 shrink-0 items-center justify-center rounded-full bg-aqua text-kuota-navy">
                  <Check aria-hidden size={16} strokeWidth={3} />
                </span>
                {requisito}
              </li>
            ))}
          </ul>
          <p className="mt-32 text-slate">{t.requisitos.nota}</p>
          <TextButton onClick={onAsesor}>{t.requisitos.asesor}</TextButton>
        </div>
      </div>
    </Seccion>
  )
}

function Testimonios() {
  return (
    <Seccion titulo={t.testimonios.titulo} fondo="fondo-amanecer">
      <ul className="grid gap-24 md:grid-cols-3">
        {t.testimonios.citas.map(({ texto, nombre, cargo, ciudad }) => (
          <li key={nombre} className="rounded-2xl border border-pebble bg-pure-white p-32">
            <figure className="flex h-full flex-col gap-24">
              <div className="flex items-center justify-between">
                <Quote
                  aria-hidden
                  size={32}
                  strokeWidth={1.5}
                  className="fill-aqua/20 text-aqua-deep"
                />
                <p className={`${chip} bg-aqua-mist font-medium text-info`}>
                  {t.testimonios.etiqueta}
                </p>
              </div>
              <blockquote className="flex-1 font-display text-heading-sm font-semibold text-balance">
                {texto}
              </blockquote>
              <figcaption className="flex items-center gap-12 text-body-sm text-slate">
                <span
                  aria-hidden
                  className="flex size-40 shrink-0 items-center justify-center rounded-full bg-kuota-navy font-display font-bold text-aqua"
                >
                  {nombre[0]}
                </span>
                <span>
                  <strong className="block text-kuota-navy">{nombre}</strong>
                  {cargo}, {ciudad}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Seccion>
  )
}

function Preguntas() {
  const { tasas } = useConfigVigente()
  const lista = t.preguntas.lista(
    formatoPorcentaje(tasas.piso),
    formatoPorcentaje(techoTasa(tasas)),
  )
  return (
    <Seccion id="preguntas" titulo={t.preguntas.titulo} fondo="bg-pure-white">
      <div className="mx-auto flex max-w-800 flex-col gap-12">
        {lista.map(({ pregunta, respuesta }) => (
          // Con el mismo `name`, el navegador deja una sola abierta a la vez.
          <details
            key={pregunta}
            name="preguntas"
            className="group rounded-2xl border border-pebble bg-pure-white px-24 transition-colors duration-200 open:border-aqua open:bg-aqua-mist hover:border-kuota-navy"
          >
            <summary className="flex min-h-72 cursor-pointer list-none items-center justify-between gap-16 py-16 text-subheading font-semibold [&::-webkit-details-marker]:hidden">
              {pregunta}
              <span className="flex size-36 shrink-0 items-center justify-center rounded-full bg-aqua-mist text-aqua-deep transition-[rotate,background-color] duration-300 ease-out group-open:rotate-45 group-open:bg-aqua group-open:text-kuota-navy">
                <Plus aria-hidden size={20} strokeWidth={2} />
              </span>
            </summary>
            <p className="pr-40 pb-24 text-slate">{respuesta}</p>
          </details>
        ))}
      </div>
    </Seccion>
  )
}

function Cierre({ onCupo }: { onCupo: () => void }) {
  const [ref, visto] = useEnVista<HTMLDivElement>()
  return (
    <section className="relative isolate overflow-hidden fondo-cierre py-96 text-center text-mist-white lg:py-136">
      <div aria-hidden className="absolute inset-0 -z-10 grano" />
      <div ref={ref} className="mx-auto flex max-w-800 flex-col items-center gap-24 px-24">
        <span aria-hidden className="text-[56px]">
          {visto && <Barras crecer />}
        </span>
        <h2 className="text-heading-lg lg:text-display">{t.cierre.titulo}</h2>
        <Button size="lg" flecha onClick={onCupo}>
          {t.cierre.boton}
        </Button>
        <p className="text-mist-white/80">{t.cierre.linea}</p>
      </div>
    </section>
  )
}

function Pie() {
  return (
    <footer className="bg-kuota-navy py-56 text-mist-white">
      <div className="mx-auto flex max-w-1200 flex-col gap-32 px-24">
        <Logo claro />
        <nav aria-label={t.pie.etiqueta}>
          <ul className="flex flex-col gap-x-32 sm:flex-row sm:flex-wrap">
            {t.pie.enlaces.map((enlace) => (
              <li key={enlace}>
                <a
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  className="inline-flex min-h-44 items-center text-body-sm underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-200 hover:decoration-aqua"
                >
                  {enlace}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="border-t border-mist-white/12 pt-24 text-caption text-mist-white/80">
          {textos.comun.avisoPrototipo}
        </p>
      </div>
    </footer>
  )
}

export function Landing() {
  const navigate = useNavigate()
  const { search, key } = useLocation()
  const [asesorAbierto, setAsesorAbierto] = useState(false)
  const abrirCupo = () => void navigate(empezarSolicitud())
  const abrirAsesor = () => setAsesorAbierto(true)

  useEffect(() => {
    document.title = textos.comun.tituloPagina(t.tituloPagina)
  }, [])

  // El hash lo usa el enrutador, así que las secciones van en ?ir=. `key` cambia con
  // cada clic y permite volver a la misma sección.
  useEffect(() => {
    const id = new URLSearchParams(search).get('ir')
    const seccion = id && document.getElementById(id)
    if (!seccion) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    seccion.scrollIntoView()
    seccion.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }, [search, key])

  return (
    <>
      <Barra onCupo={abrirCupo} onAsesor={abrirAsesor} />
      <main>
        <Heroe onCupo={abrirCupo} />
        <Confianza />
        <Empatia />
        <ComoFunciona />
        <Seccion id="simulador" titulo={t.simulador.titulo} fondo="fondo-amanecer">
          <Simulador />
        </Seccion>
        <Beneficios />
        <Seguridad />
        <Requisitos onAsesor={abrirAsesor} />
        <Testimonios />
        <Preguntas />
        <Cierre onCupo={abrirCupo} />
      </main>
      <Pie />
      <Suspense fallback={null}>
        {asesorAbierto && <ContactoAsesor onClose={() => setAsesorAbierto(false)} />}
      </Suspense>
    </>
  )
}
