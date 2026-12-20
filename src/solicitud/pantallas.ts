import type { Expediente, TipoDocumento } from '../estado/expediente'
import type { Tramo } from '../ui/Stepper'

export type Ruta =
  | 'inicio'
  | 'empresa'
  | 'necesidad'
  | 'ventas'
  | 'contacto'
  | 'autorizacion'
  | 'analisis'
  | 'resultado'
  | 'identidad'
  | 'facultades'
  | 'datos'
  | 'documentos'
  | 'estado'
  | 'oferta'
  | 'firma'
  | 'cuenta'
  | 'desembolso'

interface Pantalla {
  ruta: Ruta
  tramo: Tramo
  ancha?: boolean
  /** Lo que debe estar hecho para poder verla. Las condiciones se acumulan en orden. */
  lista: (expediente: Expediente) => boolean
}

const siempre = () => true

/** Hay (o puede haber) un crédito por el cual seguir. */
export const puedeSeguir = ({ decision }: Expediente) =>
  decision !== null &&
  decision.monto > 0 &&
  !['no_validado', 'no_por_ahora'].includes(decision.salida)

export const faltaActa = ({ decision, actaAportada }: Expediente) =>
  Boolean(decision?.excedeFacultades) && !actaAportada

export const documentosListos = ({ documentos }: Expediente) =>
  Object.values(documentos).length > 0 &&
  Object.values(documentos).every(({ estado }) => estado === 'revisado')

/** Las 17 pantallas del flujo, en orden. */
export const pantallas: readonly Pantalla[] = [
  { ruta: 'inicio', tramo: 1, lista: siempre },
  { ruta: 'empresa', tramo: 1, lista: (e) => e.respuestas.tipo !== null },
  { ruta: 'necesidad', tramo: 1, lista: (e) => e.respuestas.nit.length >= 6 },
  {
    ruta: 'ventas',
    tramo: 1,
    lista: (e) => e.respuestas.montoPedido > 0 && e.respuestas.cicloCobro !== null,
  },
  {
    ruta: 'contacto',
    tramo: 1,
    lista: (e) =>
      e.respuestas.ventasAnuales > 0 &&
      e.respuestas.cedula !== '' &&
      e.respuestas.esRepresentante !== null,
  },
  { ruta: 'autorizacion', tramo: 2, lista: (e) => e.respuestas.correo !== '' },
  {
    ruta: 'analisis',
    tramo: 2,
    lista: (e) => Boolean(e.autorizaciones.centrales && e.autorizaciones.datos),
  },
  { ruta: 'resultado', tramo: 2, lista: (e) => e.decision !== null },
  { ruta: 'identidad', tramo: 3, lista: puedeSeguir },
  { ruta: 'facultades', tramo: 3, lista: (e) => e.identidad.verificada },
  { ruta: 'datos', tramo: 3, lista: (e) => !faltaActa(e) },
  { ruta: 'documentos', tramo: 3, lista: (e) => e.empresa !== null && e.socios !== null },
  { ruta: 'estado', tramo: 3, ancha: true, lista: documentosListos },
  { ruta: 'oferta', tramo: 4, ancha: true, lista: (e) => e.hitos.decision !== undefined },
  { ruta: 'firma', tramo: 4, lista: (e) => e.oferta !== null },
  { ruta: 'cuenta', tramo: 4, lista: (e) => e.firmado },
  { ruta: 'desembolso', tramo: 4, lista: (e) => e.cuenta !== null },
]

/** Si falta algo para ver una pantalla, la última a la que sí se puede llegar. */
export function rutaPermitida(expediente: Expediente, ruta: Ruta): Ruta {
  let permitida: Ruta = 'inicio'
  for (const pantalla of pantallas) {
    if (!pantalla.lista(expediente)) return permitida
    permitida = pantalla.ruta
    if (pantalla.ruta === ruta) return ruta
  }
  return permitida
}

export function vecina(expediente: Expediente, ruta: Ruta, paso: 1 | -1): Ruta | null {
  let indice = pantallas.findIndex((pantalla) => pantalla.ruta === ruta) + paso
  while (pantallas[indice]) {
    const candidata = pantallas[indice]!.ruta
    const sobraActa = candidata === 'facultades' && !expediente.decision?.excedeFacultades
    const repiteAnalisis = candidata === 'analisis' && paso === -1
    if (!sobraActa && !repiteAnalisis) return candidata
    indice += paso
  }
  return null
}

const UMBRAL_ESTADOS_FINANCIEROS = 150_000_000

/** Solo lo que falta, según el perfil, el monto y si hay más socios. */
export function documentosRequeridos({
  decision,
  respuestas,
  socios,
}: Expediente): TipoDocumento[] {
  const monto = Math.min(decision?.monto || respuestas.montoPedido, respuestas.montoPedido)
  const lista: TipoDocumento[] = ['extractos']
  if (monto > UMBRAL_ESTADOS_FINANCIEROS) lista.push('estados_financieros')
  if (decision?.perfilId === 'construccion') lista.push('declaracion_renta')
  if (socios && socios.length > 0) lista.push('composicion_accionaria')
  return lista
}
