import { Check, LoaderCircle } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import { textos } from '../../content/es-CO'
import { configuracionVigente } from '../../estado/configuracion'
import { expedienteActual, intentosRecientes, useEstado } from '../../estado/expediente'
import { analizar } from '../analizar'
import { Paso, Reintento } from '../Paso'
import { usePaso } from '../usePaso'

const t = textos.solicitud.analisis
const DURACION_MINIMA = 5500

/**
 * Las barras del logo se arman una y otra vez mientras una línea avanza y las etapas se marcan.
 * Solo mensajes genéricos: nunca un dato encontrado en las fuentes.
 */
function Espera({ mensaje }: { mensaje: number }) {
  return (
    <div className="flex flex-col items-center gap-32 py-24">
      <div aria-hidden className="relative flex size-160 items-center justify-center">
        <span className="absolute inset-0 animate-pulsar rounded-full bg-aqua-mist" />
        <span className="absolute inset-16 animate-girar-lento rounded-full border-2 border-dashed border-aqua/40" />
        <span className="relative flex h-72 items-end gap-10">
          {['h-[40%]', 'h-[70%]', 'h-full'].map((alto, i) => (
            <span
              key={alto}
              className={`w-18 origin-bottom animate-armar rounded-full ${alto} ${i === 2 ? 'bg-signal-yellow' : 'bg-aqua'}`}
              style={{ animationDelay: `${i * 220}ms` }}
            />
          ))}
        </span>
      </div>
      <div aria-hidden className="h-6 w-full max-w-360 overflow-hidden rounded-full bg-pebble">
        <span
          className="block h-full origin-left animate-[avanzar_var(--duracion)_var(--ease-in-out)_both] rounded-full bg-aqua"
          style={{ '--duracion': `${DURACION_MINIMA}ms` } as CSSProperties}
        />
      </div>
      <ol aria-hidden className="flex w-full max-w-360 flex-col gap-12">
        {t.mensajes.map((texto, i) => {
          const estado = i < mensaje ? 'listo' : i === mensaje ? 'ahora' : 'luego'
          return (
            <li
              key={texto}
              className={`flex items-center gap-12 rounded-xl border px-16 py-12 transition-[background-color,border-color,color] duration-500 ${
                estado === 'ahora'
                  ? 'border-aqua bg-aqua-mist font-semibold text-kuota-navy'
                  : estado === 'listo'
                    ? 'border-pebble bg-pure-white text-kuota-navy'
                    : 'border-pebble bg-pure-white text-ash'
              }`}
            >
              <span className="flex size-24 shrink-0 items-center justify-center">
                {estado === 'listo' && (
                  <span className="flex size-24 animate-entrar items-center justify-center rounded-full bg-aqua text-kuota-navy">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
                {estado === 'ahora' && (
                  <LoaderCircle size={22} strokeWidth={2} className="animate-spin text-aqua-deep" />
                )}
                {estado === 'luego' && <span className="size-8 rounded-full bg-pebble" />}
              </span>
              {texto}
            </li>
          )
        })}
      </ol>
      <p role="status" className="sr-only">
        {t.mensajes[mensaje]}
      </p>
    </div>
  )
}

export function Analisis() {
  const { ir } = usePaso('analisis')
  const [mensaje, setMensaje] = useState(0)
  const [fallo, setFallo] = useState(false)
  const [vuelta, setVuelta] = useState(0)

  useEffect(() => {
    let vigente = true
    const reloj = setInterval(
      () => setMensaje((actual) => Math.min(actual + 1, t.mensajes.length - 1)),
      DURACION_MINIMA / t.mensajes.length,
    )
    const { intentos, editar, registrarIntento } = useEstado.getState()
    const recientes = intentosRecientes(intentos)
    const expediente = expedienteActual()
    const { nit } = expediente.respuestas

    Promise.all([
      analizar(expediente, configuracionVigente(), recientes.length),
      new Promise((listo) => setTimeout(listo, DURACION_MINIMA)),
    ])
      .then(([resultado]) => {
        if (!vigente) return
        registrarIntento(nit)
        const nits = new Set([...recientes.map((intento) => intento.nit), nit])
        if (nits.size >= 3) resultado.alertas.push({ tipo: 'varios_nit' })
        editar({
          ...resultado,
          canal: resultado.decision?.salida === 'asesor' ? 'asistido' : expediente.canal,
          hitos: { recibida: new Date().toISOString() },
        })
        ir('resultado', true)
      })
      .catch(() => vigente && setFallo(true))
      .finally(() => clearInterval(reloj))

    return () => {
      vigente = false
      clearInterval(reloj)
    }
    // Corre una vez por intento; `ir` cambia en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vuelta])

  return (
    <Paso ruta="analisis" titulo={t.titulo} sinAtras>
      {fallo ? (
        <Reintento
          onRetry={() => {
            setFallo(false)
            setMensaje(0)
            setVuelta(vuelta + 1)
          }}
        />
      ) : (
        <Espera mensaje={mensaje} />
      )}
    </Paso>
  )
}
