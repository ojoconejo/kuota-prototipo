import { useId, useState } from 'react'
import { PageShell } from '../app/PageShell'
import { textos } from '../content/es-CO'
import {
  puedePublicar,
  useConfigVigente,
  useConfiguracion,
  type Rol,
} from '../estado/configuracion'
import { desdeISO, fechaHora, fechaISO, fechaLarga } from '../lib/calendario'
import { formatoFrase, formatoPorcentaje } from '../lib/dinero'
import { techoTasa, usuraVigente, type Configuracion, type Sector } from '../motor/configuracion'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Dialog } from '../ui/Dialog'
import { Field } from '../ui/Field'
import { PillOptions } from '../ui/PillOptions'
import { TextButton } from '../ui/TextButton'
import { Etiquetado, NumeroEntrada } from './campos'
import { cambiosEntre, problemasDe, type Cambio } from './cambios'
import { cambiaron, simularImpacto, type Caso } from './impacto'
import { Perfiles } from './Perfiles'

const t = textos.admin

interface SeccionProps {
  config: Configuracion
  onChange: (config: Configuracion) => void
}

function Tasas({ config, onChange }: SeccionProps) {
  const base = useId()
  const { tasas } = config
  const cambiar = (cambio: Partial<Configuracion['tasas']>) =>
    onChange({ ...config, tasas: { ...tasas, ...cambio } })
  const techo = techoTasa(tasas)
  return (
    <div className="flex flex-col gap-24">
      <div className="grid gap-24 sm:grid-cols-2 lg:grid-cols-3">
        {(['usura', 'ibc', 'margen', 'piso'] as const).map((clave) => (
          <Etiquetado key={clave} label={t.tasas[clave]} id={`${base}-${clave}`}>
            <NumeroEntrada
              id={`${base}-${clave}`}
              porcentaje
              value={tasas[clave]}
              onChange={(valor) => cambiar({ [clave]: valor })}
            />
          </Etiquetado>
        ))}
        {(['vigenciaDesde', 'vigenciaHasta'] as const).map((clave) => (
          <Etiquetado key={clave} label={t.tasas[clave]} id={`${base}-${clave}`}>
            <input
              id={`${base}-${clave}`}
              type="date"
              value={tasas[clave]}
              onChange={(event) => cambiar({ [clave]: event.target.value })}
              className="h-44 rounded-xl border-[1.5px] border-field bg-pure-white px-12"
            />
          </Etiquetado>
        ))}
      </div>
      {Number.isFinite(techo) && <Alert title={t.tasas.techo(formatoPorcentaje(techo))} />}
    </div>
  )
}

const REGLAS_PORCENTAJE = ['cuotaSobreIngresosMax', 'comisionFng', 'seguroMensual']

function Reglas({ config, onChange }: SeccionProps) {
  const base = useId()
  const { reglas } = config
  const { margenes: tituloMargenes, sectores, ...campos } = t.reglas
  const cambiar = (cambio: Partial<Configuracion['reglas']>) =>
    onChange({ ...config, reglas: { ...reglas, ...cambio } })
  return (
    <div className="flex flex-col gap-40">
      <div className="grid items-end gap-24 sm:grid-cols-2 lg:grid-cols-3">
        {(Object.keys(campos) as (keyof typeof campos)[]).map((clave) => (
          <Etiquetado key={clave} label={campos[clave]} id={`${base}-${clave}`}>
            <NumeroEntrada
              id={`${base}-${clave}`}
              porcentaje={REGLAS_PORCENTAJE.includes(clave)}
              value={reglas[clave]}
              onChange={(valor) => cambiar({ [clave]: valor })}
            />
          </Etiquetado>
        ))}
      </div>
      <fieldset>
        <legend className="mb-16 text-subheading font-semibold">{tituloMargenes}</legend>
        <div className="grid gap-24 sm:grid-cols-2 lg:grid-cols-5">
          {(Object.keys(sectores) as Sector[]).map((sector) => (
            <Etiquetado key={sector} label={sectores[sector]} id={`${base}-${sector}`}>
              <NumeroEntrada
                id={`${base}-${sector}`}
                porcentaje
                value={reglas.margenes[sector]}
                onChange={(valor) => cambiar({ margenes: { ...reglas.margenes, [sector]: valor } })}
              />
            </Etiquetado>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

function TablaCambios({
  cambios,
  columna = t.borrador.campo,
}: {
  cambios: Cambio[]
  columna?: string
}) {
  const b = t.borrador
  return (
    <div tabIndex={0} role="region" aria-label={columna} className="overflow-x-auto">
      <table className="w-full min-w-480 text-left text-body-sm">
        <thead>
          <tr className="border-b border-pebble">
            {[columna, b.antes, b.despues].map((nombre) => (
              <th key={nombre} scope="col" className="py-8 pr-16 font-semibold">
                {nombre}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-pebble">
          {cambios.map(({ campo, antes, despues }) => (
            <tr key={campo + despues}>
              <th scope="row" className="py-8 pr-16 font-medium">
                {campo}
              </th>
              <td className="py-8 pr-16 text-slate">{antes}</td>
              <td className="py-8 font-medium">{despues}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const MAXIMO_CASOS = 10

function Impacto({ antes, despues }: { antes: Configuracion; despues: Configuracion }) {
  const i = t.impacto
  const [casos, setCasos] = useState<Caso[] | null>(null)
  const [corriendo, setCorriendo] = useState(false)
  const perfil = (config: Configuracion, id: string | null) =>
    config.perfiles.find((p) => p.id === id)?.nombre ?? textos.asesor.sinPerfil
  const resumir = (config: Configuracion, { salida, perfilId, monto, tasaEA }: Caso['antes']) =>
    [
      i.salidas[salida],
      ...(monto > 0
        ? [perfil(config, perfilId), formatoFrase(monto), formatoPorcentaje(tasaEA)]
        : []),
    ].join(' · ')
  const distintos = casos?.filter((caso) => Object.values(cambiaron).some((f) => f(caso))) ?? []

  return (
    <section className="flex flex-col gap-16 border-t border-pebble pt-24">
      <h3 className="text-subheading">{i.titulo}</h3>
      <p className="text-body-sm text-slate">{i.texto}</p>
      <Button
        variant="secondary"
        className="self-start"
        onClick={async () => {
          setCorriendo(true)
          setCasos(await simularImpacto(antes, despues, fechaISO(new Date())))
          setCorriendo(false)
        }}
      >
        {corriendo ? i.corriendo : i.correr}
      </Button>
      <div role="status" className="flex flex-col gap-16 empty:hidden">
        {casos && (
          <>
            <p className="text-body-sm font-medium">{i.cambian}</p>
            <dl className="grid grid-cols-2 gap-16 sm:grid-cols-4">
              {(Object.keys(cambiaron) as (keyof typeof cambiaron)[]).map((clave) => (
                <div key={clave}>
                  <dt className="text-body-sm text-slate">{i[clave]}</dt>
                  <dd className="font-display text-heading-sm font-bold">
                    {casos.filter(cambiaron[clave]).length}{' '}
                    <span className="font-sans text-body-sm font-normal text-ash">
                      {i.de(casos.length)}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            {distintos.length === 0 ? (
              <p>{i.sinCambios}</p>
            ) : (
              <>
                <TablaCambios
                  columna={i.caso}
                  cambios={distintos.slice(0, MAXIMO_CASOS).map((caso) => ({
                    campo: caso.nombre,
                    antes: resumir(antes, caso.antes),
                    despues: resumir(despues, caso.despues),
                  }))}
                />
                {distintos.length > MAXIMO_CASOS && (
                  <p className="text-body-sm text-slate">
                    {i.mas(distintos.length - MAXIMO_CASOS)}
                  </p>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}

function BorradorPendiente() {
  const { rol, borrador, publicar, descartar } = useConfiguracion()
  const vigente = useConfigVigente()
  if (!borrador) return null
  const b = t.borrador
  const motivo = puedePublicar(rol, borrador)
    ? undefined
    : rol === 'aprobador'
      ? b.mismo
      : b.soloAprobador
  return (
    <Card className="flex flex-col gap-24 border-2 border-aqua sm:p-32">
      <div>
        <h2 className="text-heading-sm">{b.titulo}</h2>
        <p className="text-body-sm text-slate">
          {b.de(t.roles[borrador.autor], fechaHora(new Date(borrador.fecha)))}
        </p>
        <p className="mt-8">{borrador.motivo}</p>
      </div>
      <TablaCambios cambios={cambiosEntre(vigente, borrador.config)} />
      {/* Otro borrador es otra simulación. */}
      <Impacto key={borrador.fecha} antes={vigente} despues={borrador.config} />
      <div className="flex flex-wrap items-start gap-16">
        <Button onClick={publicar} disabledReason={motivo}>
          {b.publicar}
        </Button>
        <Button variant="secondary" onClick={descartar}>
          {b.descartar}
        </Button>
      </div>
    </Card>
  )
}

function Versiones() {
  const { versiones, restablecer } = useConfiguracion()
  const [confirmando, setConfirmando] = useState(false)
  const v = t.versiones
  return (
    <div className="flex flex-col gap-24">
      <ol className="flex flex-col gap-16">
        {versiones.toReversed().map((version, i, lista) => {
          const previa = lista[i + 1]
          return (
            <li key={version.numero}>
              <Card className="flex flex-col gap-12">
                <h3 className="flex items-center gap-12 text-subheading">
                  {v.version(version.numero)}
                  {i === 0 && (
                    <span className="rounded-full bg-success-bg px-12 py-2 font-sans text-caption font-medium text-success">
                      {v.vigente}
                    </span>
                  )}
                </h3>
                {version.autor && version.aprobador ? (
                  <>
                    <p className="text-body-sm text-slate">
                      {v.detalle(
                        t.roles[version.autor],
                        t.roles[version.aprobador],
                        fechaHora(new Date(version.fecha)),
                      )}
                    </p>
                    <p>{version.motivo}</p>
                  </>
                ) : (
                  <p className="text-body-sm text-slate">{v.inicial}</p>
                )}
                {previa && <TablaCambios cambios={cambiosEntre(previa.config, version.config)} />}
              </Card>
            </li>
          )
        })}
      </ol>
      <TextButton className="self-start" onClick={() => setConfirmando(true)}>
        {v.restablecer}
      </TextButton>
      {confirmando && (
        <Dialog title={v.restablecer} onClose={() => setConfirmando(false)}>
          <p className="mb-24 text-slate">{v.restablecerTexto}</p>
          <div className="flex flex-wrap gap-16">
            <Button
              onClick={() => {
                restablecer()
                setConfirmando(false)
              }}
            >
              {v.confirmar}
            </Button>
            <Button variant="secondary" onClick={() => setConfirmando(false)}>
              {v.cancelar}
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  )
}

/** Edición local sobre la versión vigente. Nada cambia en el motor hasta publicarla. */
function Editor({ seccion }: { seccion: 'perfiles' | 'tasas' | 'reglas' }) {
  const vigente = useConfigVigente()
  const { borrador, proponer } = useConfiguracion()
  const [edicion, setEdicion] = useState(vigente)
  const [motivo, setMotivo] = useState('')
  const cambios = cambiosEntre(vigente, edicion)
  const problemas = problemasDe(edicion)
  const Vista = { perfiles: Perfiles, tasas: Tasas, reglas: Reglas }[seccion]
  const b = t.borrador
  return (
    <div className="flex flex-col gap-32">
      <Vista config={edicion} onChange={setEdicion} />
      {cambios.length > 0 && (
        <Card className="flex flex-col gap-24 bg-aqua-mist">
          <h2 className="text-subheading">{b.cambios(cambios.length)}</h2>
          {problemas.length > 0 && (
            <ul
              role="alert"
              className="flex list-disc flex-col gap-4 pl-20 text-body-sm text-error"
            >
              {problemas.map((problema) => (
                <li key={problema}>{problema}</li>
              ))}
            </ul>
          )}
          {borrador && <p className="text-body-sm text-slate">{b.reemplaza}</p>}
          <Field
            label={b.motivo}
            hint={b.motivoAyuda}
            value={motivo}
            onChange={(event) => setMotivo(event.target.value)}
          />
          <div className="flex flex-wrap items-start gap-16">
            <Button
              disabledReason={problemas[0] ?? (motivo.trim() ? undefined : b.falta)}
              onClick={() => {
                proponer(edicion, motivo.trim())
                setEdicion(vigente)
                setMotivo('')
                window.scrollTo({ top: 0 })
              }}
            >
              {b.proponer}
            </Button>
            <Button variant="secondary" onClick={() => setEdicion(vigente)}>
              {b.deshacer}
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}

type Seccion = keyof typeof t.secciones

export function Admin() {
  const { rol, cambiarRol, versiones } = useConfiguracion()
  const { tasas } = useConfigVigente()
  const [seccion, setSeccion] = useState<Seccion>('perfiles')
  return (
    <PageShell titulo={t.titulo}>
      <div className="flex flex-col gap-32 pb-40">
        <Alert tone="warning" title={t.aviso} />
        {!usuraVigente(tasas, fechaISO(new Date())) && (
          <Alert tone="error" title={t.usuraVencida} role="alert">
            {t.usuraVencidaTexto(fechaLarga(desdeISO(tasas.vigenciaHasta)))}
          </Alert>
        )}
        <PillOptions
          legend={t.rol}
          name="rol"
          options={(Object.keys(t.roles) as Rol[]).map((value) => ({
            value,
            label: t.roles[value],
          }))}
          value={rol}
          onChange={cambiarRol}
        />
        <BorradorPendiente />
        <nav aria-label={t.seccionesEtiqueta} className="overflow-x-auto border-b border-pebble">
          <ul className="flex gap-24">
            {(Object.keys(t.secciones) as Seccion[]).map((clave) => (
              <li key={clave}>
                <button
                  type="button"
                  aria-current={clave === seccion ? 'page' : undefined}
                  onClick={() => setSeccion(clave)}
                  className="min-h-48 cursor-pointer border-b-3 border-transparent font-medium whitespace-nowrap text-slate -outline-offset-2! aria-[current]:border-aqua aria-[current]:text-kuota-navy"
                >
                  {t.secciones[clave]}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {seccion === 'versiones' ? (
          <Versiones />
        ) : (
          // Al publicar, la edición arranca de la versión nueva. Entre secciones se conserva.
          <Editor key={versiones.length} seccion={seccion} />
        )}
      </div>
    </PageShell>
  )
}
