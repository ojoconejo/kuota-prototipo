import {
  BadgeCheck,
  Banknote,
  CalendarCheck,
  Check,
  Clock,
  Eye,
  FileCheck,
  Headset,
  IdCard,
  Landmark,
  MailCheck,
  MessageCircleHeart,
  MessageCircleOff,
  Plus,
  ReceiptText,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'
import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { textos } from '../content/es-CO'
import { useConfigVigente } from '../estado/configuracion'
import { formatoPorcentaje } from '../lib/dinero'
import { cuota } from '../motor/calculo'
import { techoTasa } from '../motor/configuracion'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { CupoCard } from '../ui/CupoCard'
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
const EJEMPLO = { monto: 120_000_000, plazo: 24, cuota: Math.round(cuota(120_000_000, 0.208, 24)) }

interface SeccionProps {
  id?: string
  titulo?: string
  fondo?: string
  children: ReactNode
}

function Seccion({ id, titulo, fondo = '', children }: SeccionProps) {
  return (
    <section id={id} className={`py-64 lg:py-96 ${fondo}`}>
      <div className="mx-auto max-w-1200 px-24">
        {titulo && (
          <h2
            tabIndex={-1}
            className="mx-auto mb-40 max-w-800 text-center text-heading-lg lg:mb-56 lg:text-display"
          >
            {titulo}
          </h2>
        )}
        {children}
      </div>
    </section>
  )
}

function Icono({
  icono: Icon,
  className = 'text-aqua-deep',
}: {
  icono: LucideIcon
  className?: string
}) {
  return <Icon aria-hidden size={24} strokeWidth={1.75} className={`shrink-0 ${className}`} />
}

function Heroe({ onCupo }: { onCupo: () => void }) {
  const navigate = useNavigate()
  return (
    <section className="relative">
      {/* La foto termina antes que la sección: el marco de la app queda montado sobre su borde. */}
      <div className="absolute inset-x-0 top-0 bottom-120 bg-kuota-navy">
        <img
          src={foto('taller-1920')}
          srcSet={`${foto('taller-960')} 960w, ${foto('taller-1920')} 1920w`}
          sizes="100vw"
          width={1920}
          height={1280}
          alt={t.heroe.foto}
          // React 18 solo conoce el atributo en minúsculas.
          {...{ fetchpriority: 'high' }}
          className="size-full object-cover object-[68%_20%] brightness-75"
        />
        <div className="absolute inset-0 bg-(image:--overlay-hero)" />
      </div>
      <div className="relative mx-auto flex max-w-1200 flex-col items-center px-24 pt-120 text-center text-mist-white lg:pt-136">
        <p className="mb-16 text-caption font-semibold tracking-[0.08em] uppercase">
          {t.heroe.antetitulo}
        </p>
        <h1 className="max-w-1040 text-display sm:text-display lg:text-[72px] lg:leading-none lg:tracking-[-1.6px] xl:text-display-xl">
          {t.heroe.titulo}
        </h1>
        <p className="mt-24 max-w-640 text-subheading">{t.heroe.subtitulo}</p>
        <div className="mt-32 flex flex-col gap-16 self-stretch sm:flex-row sm:self-center">
          <Button size="lg" onClick={onCupo}>
            {t.heroe.boton}
          </Button>
          <Button size="lg" variant="ghost" onClick={() => void navigate('/?ir=simulador')}>
            {t.heroe.simular}
          </Button>
        </div>
        <ul className="mt-24 flex flex-wrap justify-center gap-8">
          {t.heroe.fichas.map((ficha) => (
            <li
              key={ficha}
              className="flex items-center gap-8 rounded-full border border-mist-white/50 px-16 py-6 text-body-sm"
            >
              <Check aria-hidden size={16} strokeWidth={1.75} />
              {ficha}
            </li>
          ))}
        </ul>
        <div className="mt-40 w-full max-w-560 animate-entrar rounded-2xl-2 border border-pebble bg-pure-white p-24 text-left text-kuota-navy sm:p-32">
          <CupoCard {...EJEMPLO}>
            <p className="mt-16 text-caption text-ash">
              {t.heroe.ejemplo}. {textos.cupo.aviso}
            </p>
          </CupoCard>
        </div>
      </div>
    </section>
  )
}

function Credibilidad() {
  const iconos = [FileCheck, BadgeCheck, Landmark]
  return (
    <section className="pt-56 pb-16">
      <div className="mx-auto max-w-1200 px-24 text-center">
        <p className="mx-auto mb-32 max-w-640 font-display text-heading-sm font-bold text-balance">
          {t.credibilidad.dato}
        </p>
        <ul className="flex flex-col items-center justify-center gap-16 md:flex-row md:gap-40">
          {t.credibilidad.sellos.map((sello, i) => (
            <li key={sello} className="flex items-center gap-8 text-body-sm font-medium text-slate">
              <Icono icono={iconos[i]!} />
              {sello}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Empatia() {
  const iconos = [FileCheck, Eye, MessageCircleHeart]
  return (
    <Seccion titulo={t.empatia.titulo}>
      <ul className="grid gap-24 md:grid-cols-3">
        {t.empatia.tarjetas.map(({ miedo, respuesta }, i) => (
          <li key={miedo}>
            <Card className="flex h-full flex-col gap-16">
              <Icono icono={iconos[i]!} />
              <h3 className="text-subheading">{miedo}</h3>
              <p className="text-slate">{respuesta}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Seccion>
  )
}

function ComoFunciona() {
  return (
    <Seccion id="como-funciona" titulo={t.pasos.titulo} fondo="bg-pure-white">
      <ol className="grid gap-y-32 lg:grid-cols-4 lg:gap-x-24">
        {t.pasos.lista.map(({ titulo, tiempo }, i, { length }) => (
          <li
            key={titulo}
            className="relative flex gap-16 lg:flex-col lg:items-center lg:text-center"
          >
            {i < length - 1 && (
              <span
                aria-hidden
                className="absolute top-48 -bottom-32 left-24 w-1 bg-pebble lg:top-24 lg:bottom-auto lg:left-[calc(50%+24px)] lg:h-1 lg:w-[calc(100%-24px)]"
              />
            )}
            <span
              aria-hidden
              className="flex size-48 shrink-0 items-center justify-center rounded-full bg-kuota-navy font-display font-bold text-mist-white"
            >
              {i + 1}
            </span>
            <div>
              <h3 className="text-subheading">{titulo}</h3>
              <p className="mt-4 flex items-center gap-6 text-body-sm text-slate lg:justify-center">
                <Clock aria-hidden size={16} strokeWidth={1.75} />
                {tiempo}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-56 text-center text-slate">{t.pasos.nota}</p>
    </Seccion>
  )
}

function Beneficios() {
  const iconos = [TrendingUp, CalendarCheck, ReceiptText, Headset]
  return (
    <Seccion titulo={t.beneficios.titulo} fondo="bg-pure-white">
      <ul className="grid gap-24 sm:grid-cols-2 lg:grid-cols-4">
        {t.beneficios.tarjetas.map(({ titulo, texto }, i) => (
          <li key={titulo}>
            <Card className="flex h-full flex-col gap-16">
              <span className="relative self-start">
                <Icono icono={iconos[i]!} />
                {/* El único toque amarillo de la sección. */}
                {i === 1 && (
                  <span
                    aria-hidden
                    className="absolute -top-4 -right-8 size-12 rounded-full bg-signal-yellow"
                  />
                )}
              </span>
              <h3 className="text-subheading">{titulo}</h3>
              <p className="text-slate">{texto}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Seccion>
  )
}

function Seguridad() {
  const iconos = [IdCard, Banknote, MailCheck, MessageCircleOff]
  return (
    <Seccion id="seguridad">
      <div className="rounded-2xl bg-kuota-navy px-24 py-56 text-mist-white sm:px-56 lg:py-80">
        <h2 tabIndex={-1} className="mb-40 text-center text-heading-lg lg:mb-56 lg:text-display">
          {t.seguridad.titulo}
        </h2>
        <ul className="mx-auto grid max-w-960 gap-32 md:grid-cols-2 md:gap-x-56">
          {t.seguridad.promesas.map((promesa, i) => (
            <li key={promesa} className="flex gap-16 text-subheading">
              <Icono icono={iconos[i]!} className="text-aqua" />
              {promesa}
            </li>
          ))}
        </ul>
      </div>
    </Seccion>
  )
}

function Requisitos({ onAsesor }: { onAsesor: () => void }) {
  return (
    <Seccion fondo="bg-pure-white">
      <div className="grid items-center gap-40 lg:grid-cols-2 lg:gap-80">
        <img
          src={foto('mercado-1200')}
          srcSet={`${foto('mercado-700')} 700w, ${foto('mercado-1200')} 1200w`}
          sizes="(min-width: 1024px) 560px, 100vw"
          width={1200}
          height={798}
          loading="lazy"
          alt={t.requisitos.foto}
          className="aspect-4/3 w-full rounded-2xl object-cover"
        />
        <div>
          <h2 className="mb-32 text-heading-lg">{t.requisitos.titulo}</h2>
          <ul className="flex flex-col gap-16">
            {t.requisitos.lista.map((requisito) => (
              <li key={requisito} className="flex items-center gap-16 text-subheading font-medium">
                <Icono icono={Check} />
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
    <Seccion titulo={t.testimonios.titulo}>
      <ul className="grid gap-24 md:grid-cols-3">
        {t.testimonios.citas.map(({ texto, nombre, cargo, ciudad }) => (
          <li key={nombre}>
            <Card className="h-full">
              <figure className="flex h-full flex-col gap-24">
                <p className="self-start rounded-full bg-aqua-mist px-12 py-4 text-caption font-medium text-info">
                  {t.testimonios.etiqueta}
                </p>
                <blockquote className="flex-1 text-subheading">{texto}</blockquote>
                <figcaption className="text-body-sm text-slate">
                  <strong className="block text-kuota-navy">{nombre}</strong>
                  {cargo}, {ciudad}
                </figcaption>
              </figure>
            </Card>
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
      <div className="mx-auto max-w-720">
        {lista.map(({ pregunta, respuesta }) => (
          // Con el mismo `name`, el navegador deja una sola abierta a la vez.
          <details key={pregunta} name="preguntas" className="group border-b border-pebble">
            <summary className="flex min-h-64 cursor-pointer list-none items-center justify-between gap-16 py-16 text-subheading font-semibold [&::-webkit-details-marker]:hidden">
              {pregunta}
              <Plus
                aria-hidden
                size={24}
                strokeWidth={1.75}
                className="shrink-0 text-aqua-deep transition-transform duration-200 group-open:rotate-45"
              />
            </summary>
            <p className="pr-40 pb-24 text-slate">{respuesta}</p>
          </details>
        ))}
      </div>
    </Seccion>
  )
}

function Pie() {
  return (
    <footer className="bg-kuota-navy py-56 text-mist-white">
      <div className="mx-auto flex max-w-1200 flex-col gap-32 px-24">
        <nav aria-label={t.pie.etiqueta}>
          <ul className="flex flex-col gap-x-32 sm:flex-row sm:flex-wrap">
            {t.pie.enlaces.map((enlace) => (
              <li key={enlace}>
                <a
                  href="#"
                  onClick={(event) => event.preventDefault()}
                  className="inline-flex min-h-44 items-center text-body-sm underline-offset-4 hover:underline"
                >
                  {enlace}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-caption">{textos.comun.avisoPrototipo}</p>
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
        <Credibilidad />
        <Empatia />
        <ComoFunciona />
        <Seccion id="simulador" titulo={t.simulador.titulo}>
          <Simulador />
        </Seccion>
        <Beneficios />
        <Seguridad />
        <Requisitos onAsesor={abrirAsesor} />
        <Testimonios />
        <Preguntas />
        <section className="bg-aqua-mist py-64 text-center lg:py-96">
          <div className="mx-auto flex max-w-800 flex-col items-center gap-24 px-24">
            <h2 className="text-heading-lg lg:text-display">{t.cierre.titulo}</h2>
            <Button size="lg" onClick={abrirCupo}>
              {t.cierre.boton}
            </Button>
            <p className="text-slate">{t.cierre.linea}</p>
          </div>
        </section>
      </main>
      <Pie />
      <Suspense fallback={null}>
        {asesorAbierto && <ContactoAsesor onClose={() => setAsesorAbierto(false)} />}
      </Suspense>
    </>
  )
}
