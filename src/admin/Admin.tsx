import {
  ArrowRight,
  History,
  Layers,
  Percent,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'
import { Interno, type ItemMenu } from '../app/Interno'
import { textos } from '../content/es-CO'
import { useConfigVigente, useConfiguracion, useEdicion } from '../estado/configuracion'
import { desdeISO, fechaISO, fechaLarga } from '../lib/calendario'
import { formatoFrase, formatoPorcentaje } from '../lib/dinero'
import { usuraVigente } from '../motor/configuracion'
import { Alert } from '../ui/Alert'
import { FormularioPerfil, ListaPerfiles, tituloPerfil } from './Perfiles'
import { BorradorPendiente, CambiosPendientes, Versiones } from './Revision'
import { Reglas, Tasas } from './Secciones'

const t = textos.admin
type Seccion = keyof typeof t.secciones
const SECCIONES = Object.keys(t.secciones) as Seccion[]

const iconos: Record<Seccion, LucideIcon> = {
  perfiles: Layers,
  tasas: Percent,
  reglas: SlidersHorizontal,
  versiones: History,
}

/** Botones grandes del inicio: cada uno dice qué se ajusta y cómo está hoy. */
function Inicio() {
  const { rol, versiones } = useConfiguracion()
  const { perfiles, tasas, reglas } = useConfigVigente()
  const tarjetas = t.inicio.tarjetas
  const datos: Record<Seccion, string> = {
    perfiles: tarjetas.perfiles.dato(perfiles.filter((p) => p.activo).length, perfiles.length),
    tasas: tarjetas.tasas.dato(
      formatoPorcentaje(tasas.usura),
      fechaLarga(desdeISO(tasas.vigenciaHasta)),
    ),
    reglas: tarjetas.reglas.dato(formatoFrase(reglas.umbralAsesor)),
    versiones: tarjetas.versiones.dato(versiones.length),
  }
  return (
    <div className="flex flex-col gap-32">
      <p className="-mt-16 text-slate">
        {t.inicio.saludo(textos.interno.personas[rol].nombre.split(' ')[0]!)}
      </p>
      <Alert tone="warning" title={t.aviso} />
      <BorradorPendiente />
      <ul className="grid gap-16 md:grid-cols-2">
        {SECCIONES.map((seccion) => {
          const Icono = iconos[seccion]
          return (
            <li key={seccion}>
              <Link
                to={`/admin/${seccion}`}
                className="group relative flex h-full min-h-240 flex-col gap-20 overflow-hidden rounded-2xl border border-pebble bg-pure-white p-28 transition-[border-color,scale] duration-200 hover:border-kuota-navy active:scale-99 sm:p-32"
              >
                {/* Las barras del logo, apenas visibles, crecen al pasar el puntero. */}
                <span
                  aria-hidden
                  className="absolute right-28 bottom-28 flex h-56 max-sm:hidden items-end gap-6 opacity-15 transition-opacity duration-300 group-hover:opacity-100"
                >
                  {['h-[40%]', 'h-[70%]', 'h-full'].map((alto, i) => (
                    <span
                      key={alto}
                      className={`w-10 origin-bottom rounded-full transition-transform duration-500 ease-out group-hover:scale-y-110 ${alto} ${i === 2 ? 'bg-signal-yellow' : 'bg-aqua'}`}
                    />
                  ))}
                </span>
                <span className="flex size-64 items-center justify-center rounded-2xl bg-aqua-mist text-aqua-deep transition-colors duration-200 group-hover:bg-aqua group-hover:text-kuota-navy">
                  <Icono aria-hidden size={30} strokeWidth={1.5} />
                </span>
                <span className="flex flex-col gap-8">
                  <span className="flex items-center gap-8 font-display text-heading-sm font-bold">
                    {t.secciones[seccion]}
                    <ArrowRight
                      aria-hidden
                      size={22}
                      strokeWidth={2}
                      className="transition-transform duration-200 group-hover:translate-x-4"
                    />
                  </span>
                  <span className="max-w-400 text-slate">{tarjetas[seccion].texto}</span>
                </span>
                <span className="mt-auto self-start rounded-full bg-navy-tint px-12 py-4 text-body-sm font-medium">
                  {datos[seccion]}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Admin() {
  const { seccion, perfil } = useParams()
  const rol = useConfiguracion((estado) => estado.rol)
  const { tasas } = useConfigVigente()
  const edicion = useEdicion()

  if (seccion && !SECCIONES.includes(seccion as Seccion)) return <Navigate to="/admin" replace />
  const actual = seccion as Seccion | undefined

  const titulo = perfil ? tituloPerfil(edicion, perfil) : actual ? t.secciones[actual] : t.titulo
  const menu: ItemMenu[] = [
    { etiqueta: t.inicio.menu, to: '/admin', actual: !actual },
    ...SECCIONES.map((clave) => ({
      etiqueta: t.secciones[clave],
      to: `/admin/${clave}`,
      actual: clave === actual,
    })),
  ]
  const contenido = perfil ? (
    <FormularioPerfil key={perfil} id={perfil} />
  ) : (
    {
      perfiles: <ListaPerfiles />,
      tasas: <Tasas />,
      reglas: <Reglas />,
      versiones: <Versiones />,
      inicio: <Inicio />,
    }[actual ?? 'inicio']
  )

  return (
    <Interno titulo={titulo} rol={rol} menu={menu}>
      <div className="flex flex-1 flex-col gap-24 pb-40">
        {!usuraVigente(tasas, fechaISO(new Date())) && (
          <Alert tone="error" title={t.usuraVencida} role="alert">
            {t.usuraVencidaTexto(fechaLarga(desdeISO(tasas.vigenciaHasta)))}
          </Alert>
        )}
        {contenido}
        {actual || perfil ? (
          <p className="mt-auto border-t border-pebble pt-16 text-caption text-ash">{t.aviso}</p>
        ) : null}
        <CambiosPendientes />
      </div>
    </Interno>
  )
}
