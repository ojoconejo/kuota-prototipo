import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { textos } from '../../content/es-CO'
import {
  VERSION_TEXTOS,
  useEstado,
  useExpediente,
  type Autorizacion,
} from '../../estado/expediente'
import { ultimosCuatro } from '../../lib/enmascarar'
import { celular, correo, texto } from '../../lib/validacion'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Checkbox } from '../../ui/Checkbox'
import { Dialog } from '../../ui/Dialog'
import { Field } from '../../ui/Field'
import { TextButton } from '../../ui/TextButton'
import { Paso } from '../Paso'
import { usePaso } from '../usePaso'

const { contacto: c, autorizacion: a } = textos.solicitud
const esquema = z.object({ nombre: texto, correo, celular })
const GRATUITO = /@(gmail|hotmail|outlook|yahoo|live|icloud)\./i

export function Contacto() {
  const { siguiente } = usePaso('contacto')
  const { nombre, correo: direccion, celular: numero } = useExpediente().respuestas
  const { register, handleSubmit, formState, control } = useForm({
    resolver: zodResolver(esquema),
    mode: 'onTouched',
    defaultValues: { nombre, correo: direccion, celular: numero },
  })
  const { errors } = formState
  const escrito = useWatch({ control, name: 'correo' })

  return (
    <Paso
      ruta="contacto"
      titulo={c.titulo}
      onSubmit={() =>
        void handleSubmit((datos) => {
          useEstado.getState().responder(datos)
          siguiente()
        })()
      }
    >
      <Field
        label={c.nombre}
        autoComplete="name"
        error={errors.nombre?.message}
        {...register('nombre')}
      />
      <Field
        label={c.correo}
        type="email"
        autoComplete="email"
        hint={GRATUITO.test(escrito) ? c.correoGratuito : c.correoAyuda}
        error={errors.correo?.message}
        {...register('correo')}
      />
      <Field
        label={c.celular}
        type="tel"
        autoComplete="tel-national"
        hint={c.celularAyuda}
        error={errors.celular?.message}
        {...register('celular')}
      />
    </Paso>
  )
}

function AutorizacionAsistida() {
  const { siguiente } = usePaso('autorizacion')
  const { respuestas, autorizaciones, autorizacionEnviada } = useExpediente()
  const aceptada = Boolean(autorizaciones.centrales && autorizaciones.datos)

  useEffect(() => {
    if (aceptada) siguiente()
    // Solo cuando el cliente acepta, no en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aceptada])

  return (
    <Paso ruta="autorizacion" titulo={a.asistidoTitulo} intro={a.asistidoTexto}>
      {autorizacionEnviada ? (
        <Alert title={a.asistidoEspera} role="status">
          <p className="flex items-center gap-8">
            <LoaderCircle
              aria-hidden
              size={16}
              strokeWidth={1.75}
              className="shrink-0 animate-spin"
            />
            {a.asistidoEsperaTexto(ultimosCuatro(respuestas.celular))}
          </p>
        </Alert>
      ) : (
        <Button
          onClick={() => {
            const { editar, enviar } = useEstado.getState()
            editar({ autorizacionEnviada: true })
            enviar({
              canal: 'sms',
              para: ultimosCuatro(respuestas.celular),
              texto: a.asistidoMensaje,
            })
          }}
        >
          {a.asistidoEnviar}
        </Button>
      )}
    </Paso>
  )
}

const ninguna = { centrales: false, datos: false, whatsapp: false, ofertas: false }

function AutorizacionPropia() {
  const { siguiente } = usePaso('autorizacion')
  const [marcadas, setMarcadas] = useState<Record<Autorizacion, boolean>>(ninguna)
  const [panel, setPanel] = useState(false)

  const casilla = (clave: Autorizacion) => (
    <Checkbox
      key={clave}
      label={a.casillas[clave]}
      checked={marcadas[clave]}
      onChange={(event) => setMarcadas({ ...marcadas, [clave]: event.target.checked })}
    >
      {clave === 'centrales' && (
        <TextButton onClick={() => setPanel(true)}>{a.queConsultamos}</TextButton>
      )}
    </Checkbox>
  )

  return (
    <Paso
      ruta="autorizacion"
      titulo={a.titulo}
      intro={a.intro}
      boton={a.boton}
      falta={!(marcadas.centrales && marcadas.datos) && a.falta}
      onSubmit={() => {
        const aceptada = { fecha: new Date().toISOString(), version: VERSION_TEXTOS }
        const claves = (Object.keys(marcadas) as Autorizacion[]).filter((clave) => marcadas[clave])
        useEstado.getState().editar({
          autorizaciones: Object.fromEntries(claves.map((clave) => [clave, aceptada])),
        })
        siguiente()
      }}
    >
      <fieldset className="flex flex-col gap-8">
        <legend className="mb-8 text-body-sm font-medium">{a.obligatorias}</legend>
        {casilla('centrales')}
        {casilla('datos')}
      </fieldset>
      <fieldset className="flex flex-col gap-8 border-t border-pebble pt-24">
        <legend className="sr-only">{a.opcionales}</legend>
        <p aria-hidden className="text-body-sm font-medium">
          {a.opcionales}
        </p>
        {casilla('whatsapp')}
        {casilla('ofertas')}
      </fieldset>
      {panel && (
        <Dialog title={a.queConsultamos} onClose={() => setPanel(false)}>
          <dl className="flex flex-col gap-16">
            {a.fuentes.map(({ fuente, uso }) => (
              <div key={fuente}>
                <dt className="font-semibold">{fuente}</dt>
                <dd className="text-slate">{uso}</dd>
              </div>
            ))}
          </dl>
        </Dialog>
      )}
    </Paso>
  )
}

export function Autorizaciones() {
  return useExpediente().asesorAlLado ? <AutorizacionAsistida /> : <AutorizacionPropia />
}
