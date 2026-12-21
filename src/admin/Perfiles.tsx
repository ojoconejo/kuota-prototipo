import {
  ArrowDown,
  ArrowUp,
  Copy,
  Pencil,
  Plus,
  Power,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { textos } from '../content/es-CO'
import { useConfigVigente, useConfiguracion, useEdicion } from '../estado/configuracion'
import { formatoPorcentaje } from '../lib/dinero'
import type { Configuracion, PerfilPrestamo } from '../motor/configuracion'
import { Alert } from '../ui/Alert'
import { Button, ButtonLink } from '../ui/Button'
import { Checkbox } from '../ui/Checkbox'
import { Dialog } from '../ui/Dialog'
import { Field, Select } from '../ui/Field'
import { NumberField, type Formato } from '../ui/NumberField'
import { Grupo } from './Secciones'

const t = textos.admin.perfil
type Campo = keyof typeof t.campos

const idNuevo = () => `perfil-${Date.now().toString(36)}`

function useEditarPerfiles() {
  const config = useEdicion()
  const editar = useConfiguracion((estado) => estado.editar)
  const guardar = (perfiles: PerfilPrestamo[]) => editar({ ...config, perfiles })
  return { config, perfiles: config.perfiles, guardar }
}

function Estado({ activo }: { activo: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-6 rounded-full px-10 py-2 text-caption font-medium ${
        activo ? 'bg-success-bg text-success' : 'bg-navy-tint text-slate'
      }`}
    >
      <span aria-hidden className={`size-6 rounded-full ${activo ? 'bg-success' : 'bg-field'}`} />
      {activo ? t.activo : t.inactivo}
    </span>
  )
}

function Accion({
  icono: Icono,
  etiqueta,
  onPress,
  peligro = false,
  disabled = false,
}: {
  icono: LucideIcon
  etiqueta: string
  onPress: () => void
  peligro?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      title={etiqueta}
      disabled={disabled}
      onClick={onPress}
      className={`flex size-40 cursor-pointer items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
        peligro ? 'text-error hover:bg-error-bg' : 'text-kuota-navy hover:bg-aqua-mist'
      }`}
    >
      <Icono aria-hidden size={18} strokeWidth={1.75} />
    </button>
  )
}

/** Lista de perfiles: crear, ver y editar, activar o desactivar, duplicar, ordenar y eliminar. */
export function ListaPerfiles() {
  const navigate = useNavigate()
  const vigente = useConfigVigente()
  const { perfiles, guardar } = useEditarPerfiles()
  const [eliminando, setEliminando] = useState<PerfilPrestamo | null>(null)
  const c = t.columnas
  const cambiar = (id: string, cambio: Partial<PerfilPrestamo>) =>
    guardar(perfiles.map((p) => (p.id === id ? { ...p, ...cambio } : p)))
  const mover = (desde: number, hacia: number) => {
    const lista = [...perfiles]
    const [perfil] = lista.splice(desde, 1)
    lista.splice(hacia, 0, perfil!)
    guardar(lista)
  }

  return (
    <div className="flex flex-col gap-24">
      <div className="flex flex-wrap items-center justify-between gap-16">
        <p className="text-body-sm text-slate">{t.orden}</p>
        <ButtonLink to="/admin/perfiles/nuevo">
          <Plus aria-hidden size={18} strokeWidth={2} />
          {t.agregar}
        </ButtonLink>
      </div>
      <div
        tabIndex={0}
        role="region"
        aria-label={t.tabla}
        className="overflow-x-auto rounded-2xl border border-pebble bg-pure-white"
      >
        <table className="w-full min-w-960 text-left text-body-sm">
          <caption className="sr-only">{t.tabla}</caption>
          <thead className="bg-aqua-mist">
            <tr>
              {[c.orden, c.nombre, c.estado, c.requisitos, c.plazo, c.tasa, c.canal].map(
                (nombre) => (
                  <th key={nombre} scope="col" className="px-16 py-12 font-semibold">
                    {nombre}
                  </th>
                ),
              )}
              <th scope="col" className="px-16 py-12 text-right font-semibold">
                {c.acciones}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pebble">
            {perfiles.map((perfil, i) => {
              const nuevo = !vigente.perfiles.some(({ id }) => id === perfil.id)
              return (
                <tr
                  key={perfil.id}
                  className={`transition-colors hover:bg-mist-white ${perfil.activo ? '' : 'text-slate'}`}
                >
                  <td className="px-16 py-12">
                    <span className="flex items-center gap-4">
                      <span className="w-20 font-display font-bold tabular-nums">{i + 1}</span>
                      <Accion
                        icono={ArrowUp}
                        etiqueta={t.subirDe(perfil.nombre)}
                        disabled={i === 0}
                        onPress={() => mover(i, i - 1)}
                      />
                      <Accion
                        icono={ArrowDown}
                        etiqueta={t.bajarDe(perfil.nombre)}
                        disabled={i === perfiles.length - 1}
                        onPress={() => mover(i, i + 1)}
                      />
                    </span>
                  </td>
                  <th scope="row" className="px-16 py-12">
                    <Link
                      to={`/admin/perfiles/${perfil.id}`}
                      className="font-semibold text-kuota-navy underline-offset-4 hover:underline"
                    >
                      {perfil.nombre}
                    </Link>
                    {nuevo && (
                      <span className="ml-8 rounded-full bg-warning-bg px-8 py-2 text-caption font-medium text-warning">
                        {textos.admin.borrador.agregado}
                      </span>
                    )}
                  </th>
                  <td className="px-16 py-12">
                    <Estado activo={perfil.activo} />
                  </td>
                  <td className="px-16 py-12">
                    {t.requisitos(perfil.mesesMatriculaMin, perfil.calificacionMin)}
                  </td>
                  <td className="px-16 py-12 whitespace-nowrap">
                    {t.plazo(perfil.plazoMin, perfil.plazoMax)}
                  </td>
                  <td className="px-16 py-12 whitespace-nowrap tabular-nums">
                    {t.rango(formatoPorcentaje(perfil.tasaMin), formatoPorcentaje(perfil.tasaMax))}
                  </td>
                  <td className="px-16 py-12">{t.canales[perfil.canal]}</td>
                  <td className="px-16 py-12">
                    <span className="flex justify-end">
                      <Accion
                        icono={Pencil}
                        etiqueta={t.editarDe(perfil.nombre)}
                        onPress={() => void navigate(`/admin/perfiles/${perfil.id}`)}
                      />
                      <Accion
                        icono={Copy}
                        etiqueta={t.duplicarDe(perfil.nombre)}
                        onPress={() =>
                          // Nace inactivo: no afecta decisiones hasta que alguien lo encienda.
                          guardar([
                            ...perfiles.slice(0, i + 1),
                            {
                              ...perfil,
                              id: idNuevo(),
                              nombre: t.copia(perfil.nombre),
                              activo: false,
                            },
                            ...perfiles.slice(i + 1),
                          ])
                        }
                      />
                      <Accion
                        icono={Power}
                        etiqueta={
                          perfil.activo ? t.desactivarDe(perfil.nombre) : t.activarDe(perfil.nombre)
                        }
                        onPress={() => cambiar(perfil.id, { activo: !perfil.activo })}
                      />
                      <Accion
                        icono={Trash2}
                        peligro
                        etiqueta={t.eliminarDe(perfil.nombre)}
                        onPress={() => setEliminando(perfil)}
                      />
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <Alert tone="neutral" title={t.exclusion}>
        {t.exclusionTexto}
      </Alert>
      {eliminando && (
        <Eliminar
          perfil={eliminando}
          onClose={() => setEliminando(null)}
          onConfirm={() => {
            guardar(perfiles.filter(({ id }) => id !== eliminando.id))
            setEliminando(null)
          }}
        />
      )}
    </div>
  )
}

function Eliminar({
  perfil,
  onClose,
  onConfirm,
}: {
  perfil: PerfilPrestamo
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <Dialog title={t.eliminarTitulo(perfil.nombre)} onClose={onClose}>
      <p className="mb-24 text-slate">{t.eliminarTexto}</p>
      <div className="flex flex-wrap gap-16">
        <Button onClick={onConfirm} className="bg-error! text-pure-white! hover:bg-error/90!">
          {t.confirmarEliminar}
        </Button>
        <Button variant="secondary" onClick={onClose}>
          {t.cancelar}
        </Button>
      </div>
    </Dialog>
  )
}

const FORMATOS: Partial<Record<Campo, Formato>> = {
  endeudamientoMax: 'porcentaje',
  topeVentas: 'porcentaje',
  tasaMin: 'porcentaje',
  tasaMax: 'porcentaje',
  coberturaMin: 'decimal',
}
/** Pueden quedar sin mirar: null. */
const OPCIONALES = new Set<Campo>(['moras12MesesMax', 'endeudamientoMax'])

const GRUPOS: Record<keyof typeof t.grupos, Campo[]> = {
  general: [],
  requisitos: [
    'mesesMatriculaMin',
    'calificacionMin',
    'calificacionMax',
    'moras12MesesMax',
    'endeudamientoMax',
    'coberturaMin',
    'mesesFacturacionMin',
  ],
  condiciones: ['topeVentas', 'plazoMin', 'plazoMax', 'tasaMin', 'tasaMax'],
}

function erroresDe(perfil: PerfilPrestamo): Partial<Record<Campo, string>> {
  const e = textos.admin.errores
  const errores: Partial<Record<Campo, string>> = {}
  if (!perfil.nombre.trim()) errores.nombre = e.nombre
  for (const campo of [...GRUPOS.requisitos, ...GRUPOS.condiciones]) {
    const valor = perfil[campo]
    if (typeof valor === 'number' && !Number.isFinite(valor)) errores[campo] = e.vacio
  }
  if (perfil.plazoMin > perfil.plazoMax) errores.plazoMax = e.plazos(perfil.nombre)
  if (perfil.tasaMin > perfil.tasaMax) errores.tasaMax = e.tasas(perfil.nombre)
  return errores
}

/** Crear o editar un perfil. Guardar lo deja en la edición; falta proponerlo y aprobarlo. */
export function FormularioPerfil({ id }: { id: string }) {
  const navigate = useNavigate()
  const { perfiles, guardar } = useEditarPerfiles()
  const existente = perfiles.find((p) => p.id === id)
  const esNuevo = id === 'nuevo'
  const [perfil, setPerfil] = useState<PerfilPrestamo | undefined>(() =>
    esNuevo
      ? { ...perfiles.at(-1)!, id: idNuevo(), nombre: '', activo: false }
      : existente && { ...existente },
  )
  const [eliminando, setEliminando] = useState(false)

  if (!perfil) {
    return (
      <div className="flex flex-col items-start gap-24">
        <Alert tone="neutral" title={t.noExiste} />
        <ButtonLink to="/admin/perfiles" variant="secondary">
          {t.volver}
        </ButtonLink>
      </div>
    )
  }

  const cambiar = (cambio: Partial<PerfilPrestamo>) => setPerfil({ ...perfil, ...cambio })
  const errores = erroresDe(perfil)
  const igual = !esNuevo && JSON.stringify(perfil) === JSON.stringify(existente)
  const volver = () => void navigate('/admin/perfiles')

  const numero = (campo: Campo) => {
    const valor = perfil[campo] as number | null
    const etiqueta = t.campos[campo]
    return (
      <div key={campo} className="flex flex-col gap-8">
        {OPCIONALES.has(campo) && (
          <Checkbox
            label={t.mirar(etiqueta)}
            checked={valor !== null}
            onChange={(marcada) => cambiar({ [campo]: marcada ? 0 : null })}
          />
        )}
        {valor === null ? (
          <p className="rounded-xl bg-navy-tint px-16 py-12 text-body-sm text-slate">
            {etiqueta}: {textos.admin.noAplica}
          </p>
        ) : (
          <NumberField
            label={etiqueta}
            formato={FORMATOS[campo] ?? 'entero'}
            value={valor}
            error={errores[campo]}
            onChange={(numero) => cambiar({ [campo]: numero })}
          />
        )}
      </div>
    )
  }

  return (
    <form
      className="flex flex-col gap-24"
      onSubmit={(event) => {
        event.preventDefault()
        guardar(
          esNuevo ? [...perfiles, perfil] : perfiles.map((p) => (p.id === perfil.id ? perfil : p)),
        )
        volver()
      }}
    >
      <Grupo titulo={t.grupos.general}>
        <div className="grid items-start gap-24 sm:grid-cols-2">
          <Field
            label={t.campos.nombre}
            value={perfil.nombre}
            error={errores.nombre}
            onChange={(event) => cambiar({ nombre: event.target.value })}
          />
          <Select
            label={t.campos.canal}
            value={perfil.canal}
            options={Object.entries(t.canales).map(([value, label]) => ({ value, label }))}
            onChange={(valor) => cambiar({ canal: valor as PerfilPrestamo['canal'] })}
          />
          <Checkbox
            label={t.campos.activo}
            checked={perfil.activo}
            onChange={(marcada) => cambiar({ activo: marcada })}
          />
          <Checkbox
            label={t.campos.exigeFng}
            checked={perfil.exigeFng}
            onChange={(marcada) => cambiar({ exigeFng: marcada })}
          />
        </div>
      </Grupo>
      <Grupo titulo={t.grupos.requisitos}>
        <div className="grid items-start gap-24 sm:grid-cols-2 lg:grid-cols-3">
          {GRUPOS.requisitos.map(numero)}
        </div>
      </Grupo>
      <Grupo titulo={t.grupos.condiciones}>
        <div className="grid items-start gap-24 sm:grid-cols-2 lg:grid-cols-3">
          {GRUPOS.condiciones.map(numero)}
        </div>
      </Grupo>
      <div className="flex flex-wrap items-start justify-between gap-16">
        <div className="flex flex-wrap items-start gap-16">
          <Button
            type="submit"
            disabledReason={Object.values(errores)[0] ?? (igual ? t.sinCambios : undefined)}
          >
            {t.guardar}
          </Button>
          <Button variant="secondary" onClick={volver}>
            {t.cancelar}
          </Button>
        </div>
        {!esNuevo && (
          <Button
            variant="secondary"
            className="border-error! text-error!"
            onClick={() => setEliminando(true)}
          >
            <Trash2 aria-hidden size={18} strokeWidth={1.75} />
            {t.eliminar}
          </Button>
        )}
      </div>
      {eliminando && (
        <Eliminar
          perfil={perfil}
          onClose={() => setEliminando(false)}
          onConfirm={() => {
            guardar(perfiles.filter((p) => p.id !== perfil.id))
            volver()
          }}
        />
      )}
    </form>
  )
}

/** Título de la pantalla del formulario. */
export const tituloPerfil = (config: Configuracion, id: string) =>
  id === 'nuevo'
    ? t.nuevoTitulo
    : t.editarTitulo(config.perfiles.find((p) => p.id === id)?.nombre ?? '')
