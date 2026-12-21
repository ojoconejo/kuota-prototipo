import {
  Archive,
  CircleAlert,
  CircleCheck,
  Clock,
  FileText,
  Hourglass,
  PenLine,
  PhoneCall,
  ScanSearch,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Interno } from '../app/Interno'
import { textos } from '../content/es-CO'
import { useConfigVigente } from '../estado/configuracion'
import { expedienteNuevo, origenDe, useEstado, type Expediente } from '../estado/expediente'
import { fechaHora } from '../lib/calendario'
import { formatoFrase } from '../lib/dinero'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Drawer } from '../ui/Drawer'
import { Select } from '../ui/Field'
import {
  estadoBandeja,
  sembrarBandeja,
  tiempoContacto,
  type EstadoBandeja,
  type Tiempo,
} from './bandeja'
import { Desembolsos } from './Desembolsos'
import { Detalle, nombreDe } from './Detalle'
import { Origen } from './Origen'

const t = textos.asesor

const semaforo: Record<Tiempo, { icono: typeof Clock; color: string }> = {
  a_tiempo: { icono: CircleCheck, color: 'bg-success-bg text-success' },
  por_vencer: { icono: Clock, color: 'bg-warning-bg text-warning' },
  vencida: { icono: CircleAlert, color: 'bg-error-bg text-error' },
}

function Semaforo({ tiempo }: { tiempo: Tiempo }) {
  const { icono: Icon, color } = semaforo[tiempo]
  return (
    <span
      className={`inline-flex items-center gap-4 rounded-full px-8 py-2 text-caption font-medium ${color}`}
    >
      <Icon aria-hidden size={14} strokeWidth={1.75} />
      {t.tiempos[tiempo]}
    </span>
  )
}

const iconos: Record<EstadoBandeja, LucideIcon> = {
  contactar: PhoneCall,
  documentos: FileText,
  estudio: ScanSearch,
  firma: PenLine,
  curso: Hourglass,
  cerrada: Archive,
}

/** Una tarjeta por estado. Tocarla filtra la lista de abajo; tocarla otra vez quita el filtro. */
function Indicadores({
  conteo,
  activo,
  onElegir,
}: {
  conteo: Record<EstadoBandeja, number>
  activo: string
  onElegir: (estado: EstadoBandeja | '') => void
}) {
  const estados = Object.keys(iconos) as EstadoBandeja[]
  return (
    <section aria-labelledby="kpis" className="flex flex-col gap-16">
      <h2 id="kpis" className="sr-only">
        {t.kpis.titulo}
      </h2>
      <ul className="grid grid-cols-2 gap-12 md:grid-cols-3 xl:grid-cols-6">
        {estados.map((estado) => {
          const Icono = iconos[estado]
          const elegido = activo === estado
          const urgente = estado === 'contactar' && conteo[estado] > 0
          return (
            <li key={estado}>
              <button
                type="button"
                aria-pressed={elegido}
                onClick={() => onElegir(elegido ? '' : estado)}
                className={`group flex h-full w-full cursor-pointer flex-col gap-12 rounded-2xl border p-16 text-left shadow-indicador transition-[background-color,border-color,scale] duration-150 active:scale-98 ${
                  elegido
                    ? 'border-kuota-navy bg-kuota-navy text-mist-white'
                    : 'border-pebble bg-pure-white hover:border-kuota-navy'
                }`}
              >
                <span className="flex items-center justify-between gap-8">
                  <span
                    className={`flex size-36 items-center justify-center rounded-xl ${
                      elegido
                        ? 'bg-mist-white/12 text-aqua'
                        : urgente
                          ? 'bg-warning-bg text-warning'
                          : 'bg-aqua-mist text-aqua-deep'
                    }`}
                  >
                    <Icono aria-hidden size={18} strokeWidth={1.75} />
                  </span>
                  {urgente && !elegido && (
                    <span
                      aria-hidden
                      className="size-8 animate-pulse rounded-full bg-signal-yellow"
                    />
                  )}
                </span>
                <span className="font-display text-heading font-bold tabular-nums">
                  {conteo[estado]}
                </span>
                <span
                  className={`text-body-sm leading-tight ${elegido ? 'text-mist-white' : 'text-slate'}`}
                >
                  {t.estados[estado]}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

interface TablaProps {
  filas: Expediente[]
  ahora: number
  elegida?: string
}

function Tabla({ filas, ahora, elegida }: TablaProps) {
  const { perfiles } = useConfigVigente()
  const actualId = useEstado((estado) => estado.actualId)
  if (filas.length === 0) return <p className="py-24 text-slate">{t.vacia}</p>
  return (
    <ul className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
      {filas.map((e) => {
        const tiempo = tiempoContacto(e, ahora)
        const perfil = perfiles.find(({ id }) => id === e.decision?.perfilId)
        return (
          <li key={e.id}>
            <Link
              to={`/asesor/${e.id}`}
              aria-current={e.id === elegida ? 'true' : undefined}
              className="flex h-full flex-col gap-12 rounded-2xl border border-pebble bg-pure-white p-16 transition-[background-color,border-color] hover:border-kuota-navy aria-[current]:border-aqua aria-[current]:bg-aqua-mist"
            >
              <span className="flex items-start justify-between gap-12">
                <span className="font-semibold">{nombreDe(e)}</span>
                <span className="shrink-0 font-semibold tabular-nums">
                  {formatoFrase(e.respuestas.montoPedido)}
                </span>
              </span>
              <span className="flex flex-wrap items-center justify-between gap-8 text-body-sm text-slate">
                <span>
                  {t.estados[estadoBandeja(e)]} · {perfil?.nombre ?? t.sinPerfil}
                </span>
                {e.id === actualId && <span className="font-medium text-info">{t.actual}</span>}
              </span>
              <span className="mt-auto flex flex-wrap items-center gap-8 text-body-sm text-slate">
                <Origen origen={origenDe(e)} />
                {tiempo && e.limiteContacto && (
                  <>
                    <Semaforo tiempo={tiempo} />
                    {t.columnas.limite} {fechaHora(new Date(e.limiteContacto))}
                  </>
                )}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

const TODOS = { value: '', label: t.filtros.todos }
const opciones = (lista: Record<string, string>) => [
  TODOS,
  ...Object.entries(lista).map(([value, label]) => ({ value, label })),
]

const bajarA = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

export function Asesor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const expedientes = useEstado((estado) => estado.expedientes)
  const { perfiles, reglas } = useConfigVigente()
  const [filtro, setFiltro] = useState({
    estado: '',
    perfil: '',
    monto: '',
    tiempo: '',
    origen: '',
  })
  const [lista, setLista] = useState(false)
  const [ahora, setAhora] = useState(() => Date.now())

  useEffect(() => {
    let vigente = true
    void sembrarBandeja().then(() => vigente && setLista(true))
    const reloj = setInterval(() => setAhora(Date.now()), 60_000)
    return () => {
      vigente = false
      clearInterval(reloj)
    }
  }, [])

  const todas = Object.values(expedientes).filter(
    (e) => e.respuestas.nit !== '' && e.respuestas.correo !== '',
  )
  const conteo = Object.fromEntries(
    (Object.keys(iconos) as EstadoBandeja[]).map((estado) => [
      estado,
      todas.filter((e) => estadoBandeja(e) === estado).length,
    ]),
  ) as Record<EstadoBandeja, number>

  const filas = todas
    .filter((e) => !filtro.estado || estadoBandeja(e) === (filtro.estado as EstadoBandeja))
    .filter((e) => !filtro.perfil || e.decision?.perfilId === filtro.perfil)
    .filter((e) => !filtro.tiempo || tiempoContacto(e, ahora) === filtro.tiempo)
    .filter((e) => !filtro.origen || origenDe(e) === filtro.origen)
    .filter(
      (e) =>
        !filtro.monto ||
        e.respuestas.montoPedido > reglas.umbralAsesor === (filtro.monto === 'sobre'),
    )
    // Primero lo que vence antes; lo que no tiene límite, al final y por fecha.
    .sort((a, b) => {
      const limite = (e: Expediente) =>
        tiempoContacto(e, ahora) ? Date.parse(e.limiteContacto!) : Infinity
      return limite(a) - limite(b) || b.creado.localeCompare(a.creado)
    })

  const elegida = id ? expedientes[id] : undefined
  const umbral = formatoFrase(reglas.umbralAsesor)
  const filtros = [
    { clave: 'estado', label: t.filtros.estado, options: opciones(t.estados) },
    {
      clave: 'perfil',
      label: t.filtros.perfil,
      options: opciones(Object.fromEntries(perfiles.map((p) => [p.id, p.nombre]))),
    },
    {
      clave: 'monto',
      label: t.filtros.monto,
      options: opciones({
        hasta: t.filtros.hastaUmbral(umbral),
        sobre: t.filtros.sobreUmbral(umbral),
      }),
    },
    { clave: 'tiempo', label: t.filtros.limite, options: opciones(t.tiempos) },
    { clave: 'origen', label: t.origen, options: opciones(t.origenes) },
  ] as const

  const secciones = textos.interno.secciones.asesor
  return (
    <Interno
      titulo={t.titulo}
      rol="asesor"
      menu={[
        { etiqueta: secciones.solicitudes, onPress: () => bajarA('bandeja') },
        { etiqueta: secciones.desembolsos, onPress: () => bajarA('desembolsos') },
      ]}
      acciones={
        <Button
          flecha
          onClick={() => {
            useEstado.getState().abrir({
              ...expedienteNuevo(),
              asesorAlLado: true,
              canal: 'asistido',
              origen: 'asistido',
            })
            void navigate('/solicitud/inicio')
          }}
        >
          {t.iniciar}
        </Button>
      }
    >
      <div className="flex flex-col gap-48 pb-40">
        <p className="-mt-16 text-slate">
          {t.saludo(textos.interno.personas.asesor.nombre.split(' ')[0]!)}
        </p>
        <Indicadores
          conteo={conteo}
          activo={filtro.estado}
          onElegir={(estado) => setFiltro({ ...filtro, estado })}
        />
        <section id="bandeja" aria-labelledby="titulo-bandeja" className="scroll-mt-96">
          <h2 id="titulo-bandeja" className="mb-16 text-heading-sm">
            {t.bandeja}
          </h2>
          <div className="mb-24 grid grid-cols-2 gap-12 md:grid-cols-3 xl:grid-cols-5">
            {filtros.map(({ clave, label, options }) => (
              <Select
                key={clave}
                label={label}
                options={options}
                placeholder={t.filtros.todos}
                value={filtro[clave]}
                onChange={(valor) => setFiltro({ ...filtro, [clave]: valor })}
              />
            ))}
          </div>
          {lista ? (
            <Tabla filas={filas} ahora={ahora} elegida={id} />
          ) : (
            <p role="status">{t.cargando}</p>
          )}
        </section>
        <Desembolsos id="desembolsos" />
      </div>
      <Drawer
        abierto={Boolean(id) && lista}
        onClose={() => void navigate('/asesor')}
        titulo={elegida ? nombreDe(elegida) : t.noExiste}
        antetitulo={elegida?.id}
      >
        {elegida ? (
          <Detalle key={elegida.id} expediente={elegida} />
        ) : (
          <Alert tone="neutral" title={t.noExiste} />
        )}
      </Drawer>
    </Interno>
  )
}
