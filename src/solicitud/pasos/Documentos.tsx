import { Landmark } from 'lucide-react'
import { useEffect, useState } from 'react'
import { textos } from '../../content/es-CO'
import {
  useEstado,
  useExpediente,
  type Documento,
  type TipoDocumento,
} from '../../estado/expediente'
import { correoOculto } from '../../lib/enmascarar'
import { correo as esquemaCorreo } from '../../lib/validacion'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Dialog } from '../../ui/Dialog'
import { Field } from '../../ui/Field'
import { FileField } from '../../ui/FileField'
import { TextButton } from '../../ui/TextButton'
import { documentosListos, documentosRequeridos } from '../pantallas'
import { Paso } from '../Paso'
import { usePaso } from '../usePaso'

const t = textos.solicitud.documentos

const guardar = (tipo: TipoDocumento, documento: Documento) =>
  useEstado.getState().editar(({ documentos }) => ({
    documentos: {
      ...documentos,
      [tipo]: { ...documento, pedidoPorAsesor: documentos[tipo]?.pedidoPorAsesor },
    },
  }))

function Contador({ onClose }: { onClose: () => void }) {
  const [correo, setCorreo] = useState('')
  const [error, setError] = useState<string>()
  const enviar = () => {
    const revision = esquemaCorreo.safeParse(correo)
    if (!revision.success) {
      setError(revision.error.issues[0]?.message)
      return
    }
    const { enviar: enviarMensaje, editar } = useEstado.getState()
    enviarMensaje({ canal: 'correo', para: correoOculto(correo), texto: t.contadorMensaje })
    editar({ contadorInvitado: true })
    onClose()
  }
  return (
    <Dialog title={t.contadorTitulo} onClose={onClose}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          enviar()
        }}
        className="flex flex-col gap-24"
      >
        <p className="text-slate">{t.contadorTexto}</p>
        <Field
          label={t.contadorCorreo}
          type="email"
          value={correo}
          error={error}
          onChange={(event) => setCorreo(event.target.value)}
        />
        <Button type="submit">{t.contadorEnviar}</Button>
      </form>
    </Dialog>
  )
}

export function Documentos() {
  const { siguiente } = usePaso('documentos')
  const expediente = useExpediente()
  const { documentos, contadorInvitado } = expediente
  const [invitando, setInvitando] = useState(false)

  // La lista sale del perfil, el monto y los socios; lo que pidió el asesor se suma.
  useEffect(() => {
    useEstado.getState().editar((actual) => {
      const requeridos = documentosRequeridos(actual)
      const pedidos = (Object.keys(actual.documentos) as TipoDocumento[]).filter(
        (tipo) => actual.documentos[tipo]?.pedidoPorAsesor && !requeridos.includes(tipo),
      )
      return {
        documentos: Object.fromEntries(
          [...requeridos, ...pedidos].map((tipo) => {
            const previo = actual.documentos[tipo]
            // Una revisión a medias no sobrevive a una recarga.
            const util = previo && previo.estado !== 'cargando'
            return [tipo, util ? previo : { estado: 'pendiente' as const }]
          }),
        ),
      }
    })
  }, [])

  const lista = Object.entries(documentos) as [TipoDocumento, Documento][]
  return (
    <Paso
      ruta="documentos"
      titulo={t.titulo}
      intro={t.intro(lista.length)}
      falta={!documentosListos(expediente) && t.falta}
      onSubmit={() => {
        const ahora = new Date().toISOString()
        useEstado.getState().editar(({ hitos }) => ({
          hitos: { ...hitos, documentos: ahora, estudio: hitos.estudio ?? ahora },
        }))
        siguiente()
      }}
    >
      {lista.map(([tipo, documento]) => (
        <FileField
          key={tipo}
          label={t.lista[tipo].nombre}
          value={documento}
          onChange={(nuevo) => guardar(tipo, nuevo)}
          alternativa={
            tipo === 'extractos' &&
            documento.estado !== 'revisado' && (
              <TextButton
                className="text-body-sm"
                onClick={() => {
                  guardar(tipo, { estado: 'cargando' })
                  setTimeout(
                    () => guardar(tipo, { estado: 'revisado', archivo: t.bancoArchivo }),
                    1500,
                  )
                }}
              >
                <Landmark aria-hidden size={16} strokeWidth={1.75} />
                {t.banco}
              </TextButton>
            )
          }
        >
          <p className="text-body-sm text-slate">
            <strong className="font-medium text-kuota-navy">{t.porQue}:</strong>{' '}
            {t.lista[tipo].porQue}
          </p>
          {tipo === 'extractos' && <p className="text-body-sm text-slate">{t.bancoAyuda}</p>}
          {documento.pedidoPorAsesor && (
            <p className="text-body-sm font-medium text-info">{t.pedidoPorAsesor}</p>
          )}
        </FileField>
      ))}
      {contadorInvitado ? (
        <Alert tone="success" title={t.contadorListo} role="status" />
      ) : (
        <TextButton className="self-start" onClick={() => setInvitando(true)}>
          {t.contador}
        </TextButton>
      )}
      {invitando && <Contador onClose={() => setInvitando(false)} />}
    </Paso>
  )
}
