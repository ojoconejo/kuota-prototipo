import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { textos } from '../content/es-CO'
import { expedienteActual, useEstado } from '../estado/expediente'
import { fechaCompromiso, sumarDiasHabiles } from '../lib/calendario'
import { celular, correo, texto } from '../lib/validacion'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { Field } from '../ui/Field'

const t = textos.contactoAsesor
const esquema = z.object({ nombre: texto, celular, correo, mensaje: z.string() })

/** Formulario del canal asistido. Simula el envío: solo queda en la bandeja del panel de demo. */
export function ContactoAsesor({ onClose, onSent }: { onClose: () => void; onSent?: () => void }) {
  const [compromiso, setCompromiso] = useState<string | null>(null)
  const { nombre, celular: numero, correo: direccion } = expedienteActual().respuestas
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(esquema),
    mode: 'onTouched',
    defaultValues: { nombre, celular: numero, correo: direccion, mensaje: '' },
  })
  const { errors } = formState

  const enviar = handleSubmit((datos) => {
    const fecha = fechaCompromiso(sumarDiasHabiles(new Date(), 1))
    useEstado
      .getState()
      .enviar({ canal: 'correo', para: datos.correo, texto: t.mensajeEnviado(fecha) })
    onSent?.()
    setCompromiso(fecha)
  })

  return (
    <Dialog title={t.titulo} onClose={onClose}>
      {compromiso ? (
        <div className="flex flex-col gap-24">
          <Alert tone="success" title={t.listo} role="status">
            {t.compromiso(compromiso)}
          </Alert>
          <Button onClick={onClose}>{t.entendido}</Button>
        </div>
      ) : (
        <form noValidate onSubmit={enviar} className="flex flex-col gap-24">
          <p className="text-slate">{t.intro}</p>
          <Field
            label={t.nombre}
            autoComplete="name"
            error={errors.nombre?.message}
            {...register('nombre')}
          />
          <Field
            label={t.celular}
            type="tel"
            autoComplete="tel-national"
            error={errors.celular?.message}
            {...register('celular')}
          />
          <Field
            label={t.correo}
            type="email"
            autoComplete="email"
            error={errors.correo?.message}
            {...register('correo')}
          />
          <Field label={t.mensaje} {...register('mensaje')} />
          <Button type="submit">{t.enviar}</Button>
        </form>
      )}
    </Dialog>
  )
}
