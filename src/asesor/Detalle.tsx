import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { textos } from '../content/es-CO'
import { configuracionVigente, useConfigVigente } from '../estado/configuracion'
import {
  origenDe,
  useEstado,
  type Alerta,
  type Autorizacion,
  type Expediente,
  type TipoDocumento,
} from '../estado/expediente'
import { fechaHora } from '../lib/calendario'
import { formatoFrase, formatoPesos, formatoPorcentaje } from '../lib/dinero'
import { correoOculto, ultimosCuatro } from '../lib/enmascarar'
import { nitCompleto } from '../lib/nit'
import { analizar } from '../solicitud/analizar'
import { Etapas } from '../solicitud/Etapas'
import { terminarEstudio } from '../solicitud/estudio'
import { pantallas, puedeSeguir, rutaPermitida } from '../solicitud/pantallas'
import { plazosDisponibles } from '../solicitud/oferta'
import { Button } from '../ui/Button'
import { Checkbox } from '../ui/Checkbox'
import { Dialog } from '../ui/Dialog'
import { Field, Select } from '../ui/Field'
import { PillOptions } from '../ui/PillOptions'
import { Origen } from './Origen'

const t = textos.asesor
const d = t.detalle
const a = t.acciones
const listaDocumentos = textos.solicitud.documentos.lista

/** Antes de verificar la identidad, el asesor tampoco ve el nombre encontrado. */
export const nombreDe = ({ empresa, respuestas }: Expediente) =>
  empresa?.razonSocial || t.nitOculto(respuestas.nit.slice(-3))

function textoAlerta(alerta: Alerta) {
  switch (alerta.tipo) {
    case 'cambio_registro':
      return t.alertas.cambio_registro[alerta.cambio](alerta.dias)
    case 'clientes_concentrados':
      return t.alertas.clientes_concentrados(alerta.porcentaje)
    case 'datos_incorrectos': {
      const { campos } = textos.solicitud.datos
      const nombres = alerta.campos.map((campo) => campos[campo as keyof typeof campos])
      return t.alertas.datos_incorrectos(nombres.join(', ').toLocaleLowerCase('es-CO'))
    }
    default:
      return t.alertas[alerta.tipo]
  }
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-12 text-subheading">{titulo}</h3>
      {children}
    </section>
  )
}

const anotar = (id: string, texto: string) =>
  useEstado
    .getState()
    .editar(({ notas }) => ({ notas: [{ texto, fecha: new Date().toISOString() }, ...notas] }), id)

const avisar = (expediente: Expediente, texto: string) =>
  useEstado
    .getState()
    .enviar({ canal: 'correo', para: correoOculto(expediente.respuestas.correo), texto })

function PedirDocumento({ expediente, onClose }: { expediente: Expediente; onClose: () => void }) {
  const [tipo, setTipo] = useState<TipoDocumento>('estados_financieros')
  const pedir = () => {
    const { nombre } = listaDocumentos[tipo]
    useEstado.getState().editar(({ documentos, hitos }) => {
      // Con un documento nuevo en espera, el estudio se detiene hasta recibirlo.
      const { documentos: _completos, estudio: _estudio, ...previos } = hitos
      return {
        documentos: { ...documentos, [tipo]: { estado: 'pendiente', pedidoPorAsesor: true } },
        hitos: previos,
      }
    }, expediente.id)
    avisar(expediente, a.documentoMensaje(nombre))
    anotar(expediente.id, a.documentoNota(nombre))
    onClose()
  }
  return (
    <Dialog title={a.documento} onClose={onClose}>
      <div className="flex flex-col gap-24">
        <Select
          label={a.documentoCual}
          value={tipo}
          options={Object.entries(listaDocumentos).map(([value, { nombre }]) => ({
            value,
            label: nombre,
          }))}
          onChange={(valor) => setTipo(valor as TipoDocumento)}
        />
        <Button onClick={pedir}>{a.documentoPedir}</Button>
      </div>
    </Dialog>
  )
}

function ProponerEstructura({
  expediente,
  onClose,
}: {
  expediente: Expediente
  onClose: () => void
}) {
  const config = useConfigVigente()
  const [plazo, setPlazo] = useState(expediente.decision?.plazo ?? expediente.respuestas.plazo)
  const [conFng, setConFng] = useState(expediente.conFng)
  const [propuesta, setPropuesta] = useState<Awaited<ReturnType<typeof analizar>> | null>(null)
  const respuestas = { ...expediente.respuestas, plazo }
  const decision = propuesta?.decision

  const calcular = async () =>
    setPropuesta(await analizar({ respuestas, conFng }, configuracionVigente(), 0))

  return (
    <Dialog title={a.estructura} onClose={onClose}>
      <div className="flex flex-col gap-24">
        <p className="text-slate">{a.estructuraTexto}</p>
        <PillOptions
          legend={d.plazo}
          name="plazo-propuesta"
          options={plazosDisponibles(expediente, config).map((value) => ({
            value,
            label: textos.comun.meses(value),
          }))}
          value={plazo}
          onChange={(valor) => {
            setPlazo(valor)
            setPropuesta(null)
          }}
        />
        <Checkbox
          label={a.fng}
          checked={conFng}
          onChange={(marcada) => {
            setConFng(marcada)
            setPropuesta(null)
          }}
        />
        <p role="status" className="font-medium empty:hidden">
          {decision &&
            (decision.monto > 0
              ? a.resultado(
                  formatoFrase(decision.monto),
                  formatoPesos(decision.cuota),
                  decision.plazo,
                )
              : a.sinResultado)}
        </p>
        {propuesta && decision && decision.monto > 0 ? (
          <Button
            onClick={() => {
              useEstado
                .getState()
                .editar({ respuestas, conFng, decision, alertas: propuesta.alertas }, expediente.id)
              avisar(expediente, a.propuestaMensaje)
              anotar(expediente.id, a.propuestaNota(formatoFrase(decision.monto), decision.plazo))
              onClose()
            }}
          >
            {a.enviar}
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => void calcular()}>
            {a.calcular}
          </Button>
        )}
      </div>
    </Dialog>
  )
}

function Acciones({ expediente }: { expediente: Expediente }) {
  const navigate = useNavigate()
  const { reglas } = useConfigVigente()
  const [dialogo, setDialogo] = useState<'documento' | 'estructura' | null>(null)
  const { id, decision, hitos, contactado, limiteContacto, enComite, oferta, desembolso } =
    expediente
  const { editar, abrir } = useEstado.getState()
  const abierta = decision !== null && puedeSeguir(expediente) && !desembolso
  const exigeComite = expediente.respuestas.montoPedido > reglas.umbralAsesor
  const cerrar = () => setDialogo(null)

  // Con un “No pudimos validar” o un “No por ahora” el cliente no tiene pantalla para seguir:
  // retomar lo dejaría frente a su propio mensaje de cierre.
  const cerrada = decision !== null && !puedeSeguir(expediente)
  const salida = decision?.salida === 'no_validado' ? 'no_validado' : 'no_por_ahora'
  const conmigo = { ...expediente, asesorAlLado: true, canal: 'asistido' as const }
  // Al punto más avanzado al que llegó el cliente.
  const destino = rutaPermitida(conmigo, pantallas.at(-1)!.ruta)

  return (
    <Bloque titulo={a.titulo}>
      {cerrada && (
        <p className="mb-16 rounded-xl bg-navy-tint px-16 py-12 text-body-sm">
          {a.sinRetomar[salida]}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-12">
        {!desembolso && !cerrada && (
          <Button
            flecha
            onClick={() => {
              abrir(conmigo)
              void navigate(`/solicitud/${destino}`)
            }}
          >
            {a.retomar}
          </Button>
        )}
        {limiteContacto && !contactado && (
          <Button
            variant="secondary"
            onClick={() => {
              editar({ contactado: new Date().toISOString() }, id)
              anotar(id, a.notaContacto)
            }}
          >
            {a.contacto}
          </Button>
        )}
        {abierta && !hitos.decision && (
          <Button variant="secondary" onClick={() => setDialogo('documento')}>
            {a.documento}
          </Button>
        )}
        {abierta && !oferta && (
          <Button variant="secondary" onClick={() => setDialogo('estructura')}>
            {a.estructura}
          </Button>
        )}
        {abierta && exigeComite && hitos.estudio && !hitos.decision && (
          <Button
            variant="secondary"
            onClick={() => {
              if (enComite) terminarEstudio(id)
              else {
                editar({ enComite: true }, id)
                anotar(id, a.comiteNota)
              }
            }}
          >
            {enComite ? a.comiteAprobar : a.comite}
          </Button>
        )}
      </div>
      <div className="mt-12 flex flex-col gap-4 text-body-sm text-slate empty:hidden">
        {!desembolso && !cerrada && <p>{a.retomarEn(textos.demo.pantallas[destino])}</p>}
        {contactado && <p>{a.contactado(fechaHora(new Date(contactado)))}</p>}
        {abierta && exigeComite && !hitos.decision && (
          <p>
            {enComite && <strong>{a.enComite}. </strong>}
            {a.comiteAyuda}
          </p>
        )}
      </div>
      {dialogo === 'documento' && <PedirDocumento expediente={expediente} onClose={cerrar} />}
      {dialogo === 'estructura' && <ProponerEstructura expediente={expediente} onClose={cerrar} />}
    </Bloque>
  )
}

function Notas({ expediente }: { expediente: Expediente }) {
  const [texto, setTexto] = useState('')
  return (
    <Bloque titulo={d.notas}>
      <form
        className="flex flex-wrap items-end gap-12"
        onSubmit={(event) => {
          event.preventDefault()
          if (!texto.trim()) return
          anotar(expediente.id, texto.trim())
          setTexto('')
        }}
      >
        <div className="min-w-200 flex-1">
          <Field
            label={d.nuevaNota}
            value={texto}
            onChange={(event) => setTexto(event.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary">
          {d.agregarNota}
        </Button>
      </form>
      <ul className="mt-16 flex flex-col gap-8">
        {expediente.notas.map((nota) => (
          <li key={nota.fecha + nota.texto} className="text-body-sm">
            <span className="text-ash">{fechaHora(new Date(nota.fecha))}</span> {nota.texto}
          </li>
        ))}
      </ul>
    </Bloque>
  )
}

export function Detalle({ expediente }: { expediente: Expediente }) {
  const { decision, respuestas, autorizaciones, documentos, alertas, empresa } = expediente
  const { perfiles } = useConfigVigente()
  const perfil = perfiles.find(({ id }) => id === decision?.perfilId)
  const cifras = [
    { nombre: d.solicitado, valor: formatoFrase(respuestas.montoPedido) },
    ...(decision && decision.monto > 0
      ? [
          { nombre: d.posible, valor: formatoFrase(decision.monto) },
          { nombre: d.plazo, valor: textos.comun.meses(decision.plazo) },
          { nombre: d.tasa, valor: formatoPorcentaje(decision.tasaEA) },
        ]
      : []),
    { nombre: textos.asesor.columnas.perfil, valor: perfil?.nombre ?? t.sinPerfil },
    ...(decision?.tamano ? [{ nombre: d.tamano, valor: d.tamanos[decision.tamano] }] : []),
  ]
  const origen = origenDe(expediente)
  return (
    <div className="flex flex-col gap-32">
      <div className="flex flex-wrap items-center gap-12">
        <Origen
          origen={origen}
          pidioAsesor={origen === 'autogestion' && expediente.canal === 'asistido'}
        />
        <p className="text-body-sm text-slate">
          {empresa ? nitCompleto(respuestas.nit) : d.reserva}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-16 md:grid-cols-3">
        {cifras.map(({ nombre, valor }) => (
          <div key={nombre}>
            <dt className="text-body-sm text-slate">{nombre}</dt>
            <dd className="font-semibold">{valor}</dd>
          </div>
        ))}
        <div className="col-span-full text-body-sm">
          <dt className="text-slate">{d.contacto}</dt>
          <dd>
            {respuestas.nombre} · {correoOculto(respuestas.correo)} ·{' '}
            {ultimosCuatro(respuestas.celular)} · {d.cedula} {ultimosCuatro(respuestas.cedula)}
          </dd>
        </div>
      </dl>
      <Acciones expediente={expediente} />
      <Bloque titulo={d.alertas}>
        <ul className="flex flex-col gap-4 text-body-sm">
          {alertas.length === 0 && <li className="text-slate">{d.sinAlertas}</li>}
          {alertas.map((alerta) => (
            <li key={alerta.tipo} className="rounded-xl bg-warning-bg px-16 py-8 text-warning">
              {textoAlerta(alerta)}
            </li>
          ))}
        </ul>
        {decision && decision.codigos.length > 0 && (
          <p className="mt-12 text-body-sm text-slate">
            {d.razones}: {decision.codigos.join(', ')}
          </p>
        )}
      </Bloque>
      <div className="grid gap-32 md:grid-cols-2">
        <Bloque titulo={d.etapas}>
          <Etapas expediente={expediente} />
        </Bloque>
        <div className="flex flex-col gap-32">
          <Bloque titulo={d.autorizaciones}>
            <dl className="flex flex-col gap-12 text-body-sm">
              {(Object.keys(d.nombresAutorizacion) as Autorizacion[]).map((clave) => {
                const dada = autorizaciones[clave]
                return (
                  <div key={clave}>
                    <dt className="font-medium">{d.nombresAutorizacion[clave]}</dt>
                    <dd className="text-slate">
                      {dada
                        ? `${fechaHora(new Date(dada.fecha))}, ${d.version(dada.version)}`
                        : d.noAutorizada}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </Bloque>
          <Bloque titulo={d.documentos}>
            <ul className="flex flex-col gap-8 text-body-sm">
              {Object.keys(documentos).length === 0 && (
                <li className="text-slate">{d.sinDocumentos}</li>
              )}
              {(Object.keys(documentos) as TipoDocumento[]).map((tipo) => (
                <li key={tipo} className="flex justify-between gap-16">
                  {listaDocumentos[tipo].nombre}
                  <span className="shrink-0 font-medium">
                    {textos.solicitud.archivo.estados[documentos[tipo]!.estado]}
                  </span>
                </li>
              ))}
            </ul>
          </Bloque>
        </div>
      </div>
      <Notas expediente={expediente} />
    </div>
  )
}
