import { useEffect, useState } from 'react'
import { textos } from '../../content/es-CO'
import { configuracionVigente } from '../../estado/configuracion'
import { expedienteActual, intentosRecientes, useEstado } from '../../estado/expediente'
import { analizar } from '../analizar'
import { Paso, Reintento } from '../Paso'
import { usePaso } from '../usePaso'

const t = textos.solicitud.analisis
const DURACION_MINIMA = 5500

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
        <div className="flex flex-col items-center gap-40 py-56">
          <div aria-hidden className="flex h-96 items-end gap-12">
            {['h-[40%]', 'h-[70%]', 'h-full'].map((alto, i) => (
              <span
                key={alto}
                className={`w-20 origin-bottom animate-pulsar rounded-full bg-aqua ${alto}`}
                style={{ animationDelay: `${i * 200}ms` }}
              />
            ))}
          </div>
          <p role="status" className="text-center text-subheading text-slate">
            {t.mensajes[mensaje]}
          </p>
        </div>
      )}
    </Paso>
  )
}
