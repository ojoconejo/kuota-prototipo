import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'framer-motion'
import type { ComponentType } from 'react'
import { Navigate, useParams } from 'react-router'
import { NoEncontrada } from '../app/NoEncontrada'
import { useExpediente } from '../estado/expediente'
import { rutaPermitida, type Ruta } from './pantallas'
import { Analisis } from './pasos/Analisis'
import { Autorizaciones, Contacto } from './pasos/Contacto'
import { Cuenta } from './pasos/Cuenta'
import { Datos } from './pasos/Datos'
import { Desembolso } from './pasos/Desembolso'
import { Documentos } from './pasos/Documentos'
import { Inicio, Necesidad, Nit, Ventas } from './pasos/Empresa'
import { Estado } from './pasos/Estado'
import { Firma } from './pasos/Firma'
import { Facultades, Identidad } from './pasos/Identidad'
import { Oferta } from './pasos/Oferta'
import { Resultado } from './pasos/Resultado'

const vistas: Record<Ruta, ComponentType> = {
  inicio: Inicio,
  empresa: Nit,
  necesidad: Necesidad,
  ventas: Ventas,
  contacto: Contacto,
  autorizacion: Autorizaciones,
  analisis: Analisis,
  resultado: Resultado,
  identidad: Identidad,
  facultades: Facultades,
  datos: Datos,
  documentos: Documentos,
  estado: Estado,
  oferta: Oferta,
  firma: Firma,
  cuenta: Cuenta,
  desembolso: Desembolso,
}

export function Solicitud() {
  const { paso = 'inicio' } = useParams()
  const expediente = useExpediente()
  if (!(paso in vistas)) return <NoEncontrada />

  const ruta = paso as Ruta
  const permitida = rutaPermitida(expediente, ruta)
  if (permitida !== ruta) return <Navigate to={`/solicitud/${permitida}`} replace />

  const Vista = vistas[ruta]
  return (
    <LazyMotion features={domAnimation} strict>
      {/* Con movimiento reducido quedan solo los fundidos. */}
      <MotionConfig reducedMotion="user">
        {/* Sin el recorte, el paso que entra de lado asoma una barra de desplazamiento. */}
        <div className="overflow-x-clip">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              // Otro expediente es otra solicitud: nada de lo escrito se hereda.
              key={`${expediente.id}-${ruta}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0, transitionEnd: { transform: 'none' } }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.16, ease: [0.65, 0, 0.35, 1] }}
            >
              <Vista />
            </m.div>
          </AnimatePresence>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
