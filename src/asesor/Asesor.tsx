import { CircleAlert, CircleCheck, Clock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { PageShell } from '../app/PageShell'
import { textos } from '../content/es-CO'
import { useConfigVigente } from '../estado/configuracion'
import { expedienteNuevo, useEstado, type Expediente } from '../estado/expediente'
import { fechaHora } from '../lib/calendario'
import { formatoFrase } from '../lib/dinero'
import { Alert } from '../ui/Alert'
import { Button, ButtonLink } from '../ui/Button'
import { Select } from '../ui/Field'
import {
  estadoBandeja,
  sembrarBandeja,
  tiempoContacto,
  type EstadoBandeja,
  type Tiempo,
} from './bandeja'
import { Detalle, nombreDe } from './Detalle'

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

const TODOS = { value: '', label: t.filtros.todos }
const opciones = (lista: Record<string, string>) => [
  TODOS,
  ...Object.entries(lista).map(([value, label]) => ({ value, label })),
]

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
    <ul className={`grid gap-8 ${elegida ? '' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
      {filas.map((e) => {
        const tiempo = tiempoContacto(e, ahora)
        const perfil = perfiles.find(({ id }) => id === e.decision?.perfilId)
        return (
          <li key={e.id}>
            <Link
              to={`/asesor/${e.id}`}
              aria-current={e.id === elegida ? 'true' : undefined}
              className="flex flex-col gap-8 rounded-2xl border border-pebble bg-pure-white p-16 hover:bg-aqua-mist aria-[current]:border-2 aria-[current]:border-aqua aria-[current]:bg-aqua-mist aria-[current]:p-15"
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
              {tiempo && e.limiteContacto && (
                <span className="flex flex-wrap items-center gap-8 text-body-sm text-slate">
                  <Semaforo tiempo={tiempo} />
                  {t.columnas.limite} {fechaHora(new Date(e.limiteContacto))}
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function Asesor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const expedientes = useEstado((estado) => estado.expedientes)
  const { perfiles, reglas } = useConfigVigente()
  const [filtro, setFiltro] = useState({ estado: '', perfil: '', monto: '', tiempo: '' })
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

  const filas = Object.values(expedientes)
    .filter((e) => e.respuestas.nit !== '' && e.respuestas.correo !== '')
    .filter((e) => !filtro.estado || estadoBandeja(e) === (filtro.estado as EstadoBandeja))
    .filter((e) => !filtro.perfil || e.decision?.perfilId === filtro.perfil)
    .filter((e) => !filtro.tiempo || tiempoContacto(e, ahora) === filtro.tiempo)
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
  ] as const

  return (
    <PageShell
      titulo={t.titulo}
      encabezado={
        <Button
          onClick={() => {
            useEstado
              .getState()
              .abrir({ ...expedienteNuevo(), asesorAlLado: true, canal: 'asistido' })
            void navigate('/solicitud/inicio')
          }}
        >
          {t.iniciar}
        </Button>
      }
    >
      <div className={`grid items-start gap-32 pb-40 ${id ? 'lg:grid-cols-[400px_1fr]' : ''}`}>
        <div className={id ? 'max-lg:hidden' : ''}>
          <div className={`mb-24 grid grid-cols-2 gap-12 ${id ? '' : 'md:grid-cols-4'}`}>
            {filtros.map(({ clave, label, options }) => (
              <Select
                key={clave}
                label={label}
                options={options}
                value={filtro[clave]}
                onChange={(event) => setFiltro({ ...filtro, [clave]: event.target.value })}
              />
            ))}
          </div>
          {lista ? (
            <Tabla filas={filas} ahora={ahora} elegida={id} />
          ) : (
            <p role="status">{t.cargando}</p>
          )}
        </div>
        {id && (
          <div className="flex flex-col gap-16">
            <ButtonLink to="/asesor" variant="secondary" className="self-start lg:hidden">
              {t.volver}
            </ButtonLink>
            {elegida ? (
              <Detalle key={elegida.id} expediente={elegida} />
            ) : (
              lista && <Alert tone="neutral" title={t.noExiste} />
            )}
          </div>
        )}
      </div>
    </PageShell>
  )
}
