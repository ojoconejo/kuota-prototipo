import type { textos } from '../content/es-CO'
import type { Tramo } from '../ui/Stepper'

export interface Pantalla {
  /** Última parte de la ruta y clave de su título en textos.solicitud. */
  ruta: keyof typeof textos.solicitud
  tramo: Tramo
  /** Fase del plan en la que se construye. */
  fase: 4 | 5
  ancha?: boolean
}

/** Las 17 pantallas del flujo, en orden. */
export const pantallas: readonly Pantalla[] = [
  { ruta: 'inicio', tramo: 1, fase: 4 },
  { ruta: 'empresa', tramo: 1, fase: 4 },
  { ruta: 'necesidad', tramo: 1, fase: 4 },
  { ruta: 'ventas', tramo: 1, fase: 4 },
  { ruta: 'contacto', tramo: 1, fase: 4 },
  { ruta: 'autorizacion', tramo: 2, fase: 4 },
  { ruta: 'analisis', tramo: 2, fase: 4 },
  { ruta: 'resultado', tramo: 2, fase: 4 },
  { ruta: 'identidad', tramo: 3, fase: 5 },
  { ruta: 'facultades', tramo: 3, fase: 5 },
  { ruta: 'datos', tramo: 3, fase: 5 },
  { ruta: 'documentos', tramo: 3, fase: 5 },
  { ruta: 'estado', tramo: 3, fase: 5, ancha: true },
  { ruta: 'oferta', tramo: 4, fase: 5, ancha: true },
  { ruta: 'firma', tramo: 4, fase: 5 },
  { ruta: 'cuenta', tramo: 4, fase: 5 },
  { ruta: 'desembolso', tramo: 4, fase: 5 },
]
