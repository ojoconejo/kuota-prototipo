import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { textos } from '../../content/es-CO'
import { configuracionVigente, useConfigVigente } from '../../estado/configuracion'
import {
  expedienteActual,
  expedienteNuevo,
  useEstado,
  useExpediente,
  type Expediente,
} from '../../estado/expediente'
import { ContactoAsesor } from '../../landing/ContactoAsesor'
import { desdeISO, fechaCompromiso, fechaLarga } from '../../lib/calendario'
import { formatoFrase, formatoPorcentaje } from '../../lib/dinero'
import { correoOculto } from '../../lib/enmascarar'
import type { CodigoRazon } from '../../motor/decidir'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Confeti } from '../../ui/Confeti'
import { CupoCard } from '../../ui/CupoCard'
import { TextButton } from '../../ui/TextButton'
import { analizar } from '../analizar'
import { Paso } from '../Paso'
import { puedeSeguir } from '../pantallas'
import { usePaso } from '../usePaso'

const s = textos.solicitud
const t = s.resultado

function Lista({ titulo, items }: { titulo: string; items: readonly string[] }) {
  return (
    <section>
      <h2 className="mb-8 text-subheading">{titulo}</h2>
      <ul className="flex list-disc flex-col gap-8 pl-20 text-slate marker:text-aqua-deep">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

function Cupo() {
  const { decision } = useExpediente()
  if (!decision) return null
  return (
    <Card className="sm:p-32">
      <CupoCard contar monto={decision.monto} cuota={decision.cuota} plazo={decision.plazo}>
        <p className="mt-16 text-body-sm text-slate">{t.aviso}</p>
      </CupoCard>
    </Card>
  )
}

function Preaprobado() {
  const { siguiente } = usePaso('resultado')
  const { decision, respuestas, celebrado } = useExpediente()
  const [confeti] = useState(!celebrado)
  useEffect(() => {
    useEstado.getState().editar({ celebrado: true })
  }, [])
  if (!decision) return null
  const p = t.preaprobado
  return (
    <Paso
      ruta="resultado"
      titulo={p.titulo}
      intro={p.texto(formatoFrase(decision.monto))}
      indicador="navy"
      boton={p.boton}
      onSubmit={siguiente}
    >
      {confeti && <Confeti />}
      <Cupo />
      {decision.plazo !== respuestas.plazo && (
        <p className="text-body-sm text-slate">{p.plazoAjustado(decision.plazo)}</p>
      )}
      <Alert title={p.siguiente}>{p.siguienteTexto}</Alert>
    </Paso>
  )
}

function Contraoferta() {
  const { siguiente } = usePaso('resultado')
  const { decision, conFng } = useExpediente()
  const { comisionFng } = useConfigVigente().reglas
  const [calculando, setCalculando] = useState(false)
  if (!decision) return null
  const c = t.contraoferta

  const recalcular = async (cambio: Partial<Expediente>) => {
    setCalculando(true)
    const { editar, intentos } = useEstado.getState()
    editar(cambio)
    // Es la misma solicitud: no cuenta como otro intento.
    const previos = Math.max(0, intentos.length - 1)
    editar(await analizar(expedienteActual(), configuracionVigente(), previos))
    setCalculando(false)
  }

  return (
    <Paso
      ruta="resultado"
      titulo={c.titulo}
      intro={c.texto(formatoFrase(decision.monto))}
      indicador="navy"
      boton={calculando ? c.recalculando : c.aceptar(formatoFrase(decision.monto))}
      onSubmit={() => !calculando && siguiente()}
    >
      <div aria-live="polite" aria-busy={calculando} className="flex flex-col gap-16">
        <Cupo />
        <p className="text-slate">
          {s.razones.R10} {conFng && c.conFng}
        </p>
      </div>
      {(decision.plazo < decision.plazoMax || !conFng) && (
        <section className="flex flex-col items-start gap-16">
          <h2 className="text-subheading">{c.opciones}</h2>
          {decision.plazo < decision.plazoMax && (
            <Button
              variant="secondary"
              onClick={() =>
                void recalcular({
                  respuestas: { ...expedienteActual().respuestas, plazo: decision.plazoMax },
                })
              }
            >
              {c.plazo(decision.plazoMax)}
            </Button>
          )}
          {!conFng && (
            <>
              <Button variant="secondary" onClick={() => void recalcular({ conFng: true })}>
                {c.fng}
              </Button>
              <p className="text-body-sm text-ash">{c.fngAyuda(formatoPorcentaje(comisionFng))}</p>
            </>
          )}
        </section>
      )}
    </Paso>
  )
}

function Asesor() {
  const expediente = useExpediente()
  const { siguiente } = usePaso('resultado')
  const { decision, limiteContacto } = expediente
  if (!decision || !limiteContacto) return null
  const a = t.asesor
  const mensaje = decision.codigos.includes('R08')
    ? a.porMonto
    : decision.codigos.includes('R12')
      ? a.porTasas
      : a.porPerfil
  return (
    <Paso
      ruta="resultado"
      titulo={a.titulo}
      intro={mensaje(formatoFrase(decision.montoPedido), fechaCompromiso(new Date(limiteContacto)))}
      boton={a.adelantar}
      onSubmit={puedeSeguir(expediente) ? siguiente : undefined}
      acciones={!puedeSeguir(expediente) && <VolverInicio />}
    >
      <Lista titulo={a.lista} items={a.documentos} />
      <Alert title={a.seguridad}>{a.seguridadTexto}</Alert>
    </Paso>
  )
}

function VolverInicio() {
  const navigate = useNavigate()
  return (
    <Button
      className="ml-auto"
      onClick={() => {
        useEstado.getState().abrir(expedienteNuevo())
        void navigate('/')
      }}
    >
      {t.volverInicio}
    </Button>
  )
}

function ConAsesor({ texto, children }: { texto: string; children?: ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  return (
    <div className="flex flex-col items-start">
      {children}
      <TextButton onClick={() => setAbierto(true)}>{texto}</TextButton>
      {abierto && <ContactoAsesor onClose={() => setAbierto(false)} />}
    </div>
  )
}

function NoPorAhora() {
  const { decision, respuestas } = useExpediente()
  const [pedidas, setPedidas] = useState(false)
  if (!decision) return null
  const n = t.noPorAhora
  const correo = correoOculto(respuestas.correo)
  const razones = decision.codigos.map((codigo) => s.razones[codigo])
  const acciones = decision.codigos.flatMap((codigo: CodigoRazon) => s.acciones[codigo] ?? [])
  return (
    <Paso ruta="resultado" titulo={n.titulo} sinAtras acciones={<VolverInicio />}>
      <Alert tone="neutral" title={n.razones}>
        <ul className="flex flex-col gap-4">
          {razones.map((razon) => (
            <li key={razon}>{razon}</li>
          ))}
        </ul>
      </Alert>
      <Lista titulo={n.hacer} items={acciones} />
      {decision.volverDesde && (
        <section>
          <h2 className="mb-8 text-subheading">{n.volver}</h2>
          <p className="text-slate">{n.volverTexto(fechaLarga(desdeISO(decision.volverDesde)))}</p>
        </section>
      )}
      <ConAsesor texto={n.asesor}>
        {pedidas ? (
          <Alert tone="success" title={n.escritoEnviado} role="status">
            {n.escritoTexto(correo)}
          </Alert>
        ) : (
          <TextButton
            onClick={() => {
              setPedidas(true)
              useEstado
                .getState()
                .enviar({ canal: 'correo', para: correo, texto: razones.join(' ') })
            }}
          >
            {n.escrito}
          </TextButton>
        )}
      </ConAsesor>
      <section className="border-t border-pebble pt-24 text-body-sm text-slate">
        <h2 className="mb-4 font-sans font-semibold">{n.quejas}</h2>
        <p>{n.quejasTexto}</p>
      </section>
    </Paso>
  )
}

function NoValidado() {
  const { limiteContacto } = useExpediente()
  const n = t.noValidado
  return (
    <Paso ruta="resultado" titulo={n.titulo} intro={n.texto} sinAtras acciones={<VolverInicio />}>
      {limiteContacto && (
        <Alert tone="neutral" title={n.cuando}>
          {n.cuandoTexto(fechaCompromiso(new Date(limiteContacto)))}
        </Alert>
      )}
      <ConAsesor texto={n.asesor} />
    </Paso>
  )
}

const vistas = {
  preaprobado: Preaprobado,
  contraoferta: Contraoferta,
  asesor: Asesor,
  no_por_ahora: NoPorAhora,
  no_validado: NoValidado,
}

export function Resultado() {
  const { decision } = useExpediente()
  if (!decision) return null
  const Vista = vistas[decision.salida]
  return <Vista />
}
