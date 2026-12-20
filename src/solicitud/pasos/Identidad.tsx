import { Check } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { textos } from '../../content/es-CO'
import {
  expedienteActual,
  useEstado,
  useExpediente,
  type Documento,
  type Expediente,
} from '../../estado/expediente'
import { sumarDiasHabiles } from '../../lib/calendario'
import { formatoFrase } from '../../lib/dinero'
import { cuota, redondearAMillon } from '../../motor/calculo'
import { ajustes, servicios } from '../../services'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { CodeField } from '../../ui/CodeField'
import { FileField } from '../../ui/FileField'
import { TextButton } from '../../ui/TextButton'
import { CODIGO_DEMO, INTENTOS_CODIGO, bloquearSolicitud, enviarCodigo } from '../codigo'
import { Paso, Reintento } from '../Paso'
import { usePaso } from '../usePaso'
import { Captura } from './Captura'

const s = textos.solicitud
const t = s.identidad

const editarIdentidad = (cambio: Partial<Expediente['identidad']>) =>
  useEstado.getState().editar(({ identidad }) => ({ identidad: { ...identidad, ...cambio } }))

interface BloqueProps {
  numero: number
  titulo: string
  hecho: boolean
  activo: boolean
  children: ReactNode
}

function Bloque({ numero, titulo, hecho, activo, children }: BloqueProps) {
  return (
    <li>
      <Card className={activo || hecho ? '' : 'bg-transparent'}>
        <h2 className="flex items-center gap-16 font-sans text-body font-semibold">
          <span
            aria-hidden
            className={`flex size-32 shrink-0 items-center justify-center rounded-full text-body-sm ${
              hecho ? 'bg-aqua' : activo ? 'bg-kuota-navy text-mist-white' : 'bg-navy-tint'
            }`}
          >
            {hecho ? <Check size={16} strokeWidth={3} /> : numero}
          </span>
          {titulo}
          {hecho && <span className="sr-only">{t.hecho}</span>}
        </h2>
        {activo && <div className="mt-24 flex flex-col gap-24">{children}</div>}
      </Card>
    </li>
  )
}

function Codigo() {
  const { respuestas, identidad } = useExpediente()
  const [destino, setDestino] = useState<string | null>(null)
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState<string>()
  const [reenviado, setReenviado] = useState(false)

  useEffect(() => {
    let vigente = true
    void enviarCodigo(respuestas.nit).then((para) => vigente && setDestino(para))
    return () => {
      vigente = false
    }
  }, [respuestas.nit])

  const revisar = (valor: string) => {
    setCodigo(valor)
    setError(undefined)
    if (valor.length < 6) return
    if (valor === CODIGO_DEMO) {
      editarIdentidad({ verificada: true })
      useEstado.getState().editar(({ hitos }) => ({
        hitos: { ...hitos, identidad: new Date().toISOString() },
      }))
      return
    }
    const intentosCodigo = identidad.intentosCodigo + 1
    editarIdentidad({ intentosCodigo })
    setCodigo('')
    if (intentosCodigo >= INTENTOS_CODIGO) {
      bloquearSolicitud(sumarDiasHabiles(new Date(), 1).toISOString())
    } else {
      setError(s.codigo.errado(INTENTOS_CODIGO - intentosCodigo))
    }
  }

  if (!destino) return <p role="status">{textos.comun.cargando}</p>
  return (
    <>
      <p>{t.codigoEnviado(destino)}</p>
      <CodeField label={s.codigo.etiqueta} value={codigo} onChange={revisar} error={error} />
      <div>
        <TextButton
          onClick={() => {
            setReenviado(true)
            void enviarCodigo(respuestas.nit)
          }}
        >
          {s.codigo.reenviar}
        </TextButton>
        <p role="status" className="text-body-sm text-slate empty:hidden">
          {reenviado && s.codigo.reenviado}
        </p>
      </div>
    </>
  )
}

export function Identidad() {
  const { siguiente } = usePaso('identidad')
  const { identidad, respuestas } = useExpediente()
  const [fotos, setFotos] = useState({ frente: false, reverso: false })
  const [revisando, setRevisando] = useState<'documento' | 'selfie' | null>(null)
  const [problema, setProblema] = useState<'ilegible' | 'caido' | null>(null)
  const { documento, selfie, verificada } = identidad

  const verificar = async (paso: 'documento' | 'selfie') => {
    setRevisando(paso)
    setProblema(null)
    const respuesta = await servicios.identidad(respuestas.nit)
    setRevisando(null)
    const legible = respuesta.ok && respuesta.data.documento_legible && !ajustes.fallos.documento
    if (!respuesta.ok) setProblema('caido')
    else if (paso === 'documento' && !legible) setProblema('ilegible')
    else editarIdentidad({ [paso]: true })
    if (paso === 'documento' && !legible) setFotos({ frente: false, reverso: false })
  }

  const capturar = (lado: 'frente' | 'reverso') => {
    const nuevas = { ...fotos, [lado]: true }
    setFotos(nuevas)
    if (nuevas.frente && nuevas.reverso) void verificar('documento')
  }
  const estadoFoto = (lado: 'frente' | 'reverso') =>
    revisando === 'documento' ? 'revisando' : fotos[lado] ? 'listo' : 'pendiente'

  return (
    <Paso
      ruta="identidad"
      titulo={t.titulo}
      intro={t.intro}
      onSubmit={siguiente}
      falta={!verificada && t.falta}
    >
      {respuestas.esRepresentante === false && <p className="text-slate">{t.otraPersona}</p>}
      {problema === 'caido' && <Reintento onRetry={() => setProblema(null)} />}
      {problema === 'ilegible' && (
        <Alert tone="warning" title={s.archivo.estados.observacion} role="alert">
          {t.ilegible}
        </Alert>
      )}
      <ol className="flex flex-col gap-16">
        <Bloque numero={1} titulo={t.pasos.documento} hecho={documento} activo={!documento}>
          <Captura
            etiqueta={t.frente}
            ayuda={t.documentoAyuda}
            camara="environment"
            estado={estadoFoto('frente')}
            onCaptura={() => capturar('frente')}
          />
          <Captura
            etiqueta={t.reverso}
            ayuda={t.documentoAyuda}
            camara="environment"
            estado={estadoFoto('reverso')}
            onCaptura={() => capturar('reverso')}
          />
        </Bloque>
        <Bloque numero={2} titulo={t.pasos.selfie} hecho={selfie} activo={documento && !selfie}>
          <Captura
            etiqueta={t.pasos.selfie}
            ayuda={t.selfieAyuda}
            camara="user"
            estado={revisando === 'selfie' ? 'revisando' : 'pendiente'}
            onCaptura={() => void verificar('selfie')}
          />
        </Bloque>
        <Bloque
          numero={3}
          titulo={t.pasos.codigo}
          hecho={verificada}
          activo={documento && selfie && !verificada}
        >
          <Codigo />
        </Bloque>
      </ol>
      {verificada && (
        <Alert tone="success" title={t.verificada} role="status">
          {t.verificadaTexto}
        </Alert>
      )}
    </Paso>
  )
}

export function Facultades() {
  const f = s.facultades
  const { siguiente } = usePaso('facultades')
  const { decision, actaAportada, respuestas } = useExpediente()
  const [acta, setActa] = useState<Documento | null>(null)
  const [limite, setLimite] = useState<number | null>(null)

  // El límite viene del registro: solo se consulta aquí, con la identidad ya verificada.
  useEffect(() => {
    let vigente = true
    void servicios.rues(respuestas.nit, respuestas.cedula).then((registro) => {
      if (vigente && registro.ok) setLimite(registro.data?.limiteFacultades ?? null)
    })
    return () => {
      vigente = false
    }
  }, [respuestas.nit, respuestas.cedula])

  if (!decision) return null
  const seguirConLimite = () => {
    if (limite === null) return
    const monto = redondearAMillon(limite)
    useEstado.getState().editar({
      decision: {
        ...decision,
        monto,
        montoMaximo: monto,
        cuota: Math.round(cuota(monto, decision.tasaEA, decision.plazo)),
        excedeFacultades: false,
      },
    })
    siguiente()
  }
  return (
    <Paso
      ruta="facultades"
      titulo={f.titulo}
      intro={
        limite === null
          ? textos.comun.cargando
          : f.texto(formatoFrase(limite), formatoFrase(decision.monto))
      }
      onSubmit={siguiente}
      falta={!actaAportada && f.falta}
    >
      <FileField
        label={f.acta}
        value={acta ?? (actaAportada ? { estado: 'revisado' } : null)}
        onChange={(documento) => {
          setActa(documento)
          useEstado.getState().editar({ actaAportada: documento.estado === 'revisado' })
        }}
      >
        <p className="text-body-sm text-slate">{f.porQue}</p>
      </FileField>
      {limite !== null && expedienteActual().decision?.excedeFacultades && (
        <Button variant="secondary" onClick={seguirConLimite} className="self-start">
          {f.menos(formatoFrase(limite))}
        </Button>
      )}
    </Paso>
  )
}
