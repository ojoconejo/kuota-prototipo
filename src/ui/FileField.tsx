import { FileCheck, FileWarning, LoaderCircle, Upload } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Button as AriaButton, FileTrigger } from 'react-aria-components'
import { textos } from '../content/es-CO'
import type { Documento } from '../estado/expediente'
import { revisarArchivo } from '../services/archivos'

const t = textos.solicitud.archivo

/** Botón secundario pequeño, el mismo para subir un archivo en cualquier pantalla. */
export const botonArchivo =
  'inline-flex min-h-44 cursor-pointer items-center gap-8 rounded-full border-[1.5px] border-kuota-navy px-20 text-body-sm font-semibold transition-[background-color,scale] duration-200 outline-none hover:bg-aqua-mist data-pressed:scale-97 data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-aqua-deep'

const estilos: Record<Documento['estado'], string> = {
  pendiente: 'bg-navy-tint text-kuota-navy',
  cargando: 'bg-info-bg text-info',
  revisado: 'bg-success-bg text-success',
  observacion: 'bg-warning-bg text-warning',
}

interface FileFieldProps {
  label: string
  value: Documento | null
  onChange: (documento: Documento) => void
  /** Va bajo el nombre: por ejemplo, por qué se pide. */
  children?: ReactNode
  /** Otra forma de entregar lo mismo, junto al botón de subir. */
  alternativa?: ReactNode
}

/** Un documento con su estado, su archivo y qué corregir si algo salió mal. */
export function FileField({ label, value, onChange, children, alternativa }: FileFieldProps) {
  const id = useId()
  const estado = value?.estado ?? 'pendiente'
  const Icon = {
    pendiente: Upload,
    cargando: LoaderCircle,
    revisado: FileCheck,
    observacion: FileWarning,
  }[estado]
  return (
    <div className="flex flex-col gap-16 rounded-2xl border border-pebble bg-pure-white p-24">
      <div className="flex flex-wrap items-start justify-between gap-x-16 gap-y-8">
        <h2
          id={`${id}-nombre`}
          className="min-w-0 flex-1 basis-200 font-sans text-body font-semibold"
        >
          {label}
        </h2>
        <p
          role="status"
          className={`flex items-center gap-6 rounded-full px-12 py-4 text-caption font-medium ${estilos[estado]}`}
        >
          <Icon
            aria-hidden
            size={16}
            strokeWidth={1.75}
            className={estado === 'cargando' ? 'animate-spin' : ''}
          />
          {t.estados[estado]}
        </p>
      </div>
      {children}
      {value?.archivo && <p className="text-body-sm break-all text-slate">{value.archivo}</p>}
      {value?.observacion && (
        <p className="text-body-sm text-warning">{t.observaciones[value.observacion]}</p>
      )}
      {estado !== 'cargando' && (
        <div className="flex flex-wrap items-center gap-x-24 gap-y-8">
          <FileTrigger
            acceptedFileTypes={['.pdf', '.jpg', '.jpeg', '.png']}
            onSelect={async (archivos) => {
              const archivo = archivos?.[0]
              if (!archivo) return
              onChange({ estado: 'cargando', archivo: archivo.name })
              onChange(await revisarArchivo(archivo))
            }}
          >
            <AriaButton
              aria-labelledby={`${id}-accion ${id}-nombre`}
              aria-describedby={`${id}-formatos`}
              className={botonArchivo}
            >
              <Upload aria-hidden size={16} strokeWidth={1.75} />
              <span id={`${id}-accion`}>{value?.archivo ? t.cambiar : t.elegir}</span>
            </AriaButton>
          </FileTrigger>
          {alternativa}
          <p id={`${id}-formatos`} className="text-caption text-ash">
            {t.formatos}
          </p>
        </div>
      )}
    </div>
  )
}
