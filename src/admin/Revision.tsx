import { useState } from 'react'
import { useNavigate } from 'react-router'
import { textos } from '../content/es-CO'
import {
  puedePublicar,
  useConfigVigente,
  useConfiguracion,
  useEdicion,
} from '../estado/configuracion'
import { fechaHora, fechaISO } from '../lib/calendario'
import { formatoFrase, formatoPorcentaje } from '../lib/dinero'
import type { Configuracion } from '../motor/configuracion'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Dialog } from '../ui/Dialog'
import { Drawer } from '../ui/Drawer'
import { Field } from '../ui/Field'
import { TextButton } from '../ui/TextButton'
import { cambiosEntre, problemasDe, type Cambio } from './cambios'
import { cambiaron, simularImpacto, type Caso } from './impacto'

const t = textos.admin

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

export function BorradorPendiente() {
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

export function Versiones() {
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

/**
 * Barra fija abajo mientras haya cambios sin proponer. Abre un panel con la lista de cambios,
 * el motivo y el botón para proponerlos: así nada cambia en el motor sin la segunda persona.
 */
export function CambiosPendientes() {
  const navigate = useNavigate()
  const vigente = useConfigVigente()
  const edicion = useEdicion()
  const { borrador, proponer, descartarEdicion } = useConfiguracion()
  const [abierto, setAbierto] = useState(false)
  const [motivo, setMotivo] = useState('')
  const cambios = cambiosEntre(vigente, edicion)
  const problemas = problemasDe(edicion)
  const b = t.borrador
  if (cambios.length === 0) return null
  return (
    <>
      <div className="sticky bottom-16 z-20 mt-32 flex animate-entrar flex-wrap items-center justify-between gap-12 rounded-2xl bg-kuota-navy py-12 pr-12 pl-24 text-mist-white sm:rounded-full">
        <p className="flex items-center gap-12 font-medium">
          <span aria-hidden className="size-8 rounded-full bg-signal-yellow" />
          {b.cambios(cambios.length)}
        </p>
        <Button onClick={() => setAbierto(true)} flecha>
          {b.revisar}
        </Button>
      </div>
      <Drawer abierto={abierto} onClose={() => setAbierto(false)} titulo={b.pendientes}>
        <div className="flex flex-col gap-24">
          <TablaCambios cambios={cambios} />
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
                setMotivo('')
                setAbierto(false)
                void navigate('/admin')
              }}
            >
              {b.proponer}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                descartarEdicion()
                setAbierto(false)
              }}
            >
              {b.descartarTodo}
            </Button>
          </div>
        </div>
      </Drawer>
    </>
  )
}
