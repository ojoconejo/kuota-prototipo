import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CicloCobro } from '../motor/calculo'
import type { Canal } from '../motor/configuracion'
import type { Decision } from '../motor/decidir'
import type { TipoCambio } from '../services/tipos'

export type Destino = 'capital' | 'inventario' | 'maquinaria' | 'deuda' | 'otro'
export type TipoSolicitante = 'empresa' | 'persona'

export interface Respuestas {
  tipo: TipoSolicitante | null
  nit: string
  montoPedido: number
  plazo: number
  destino: Destino
  cicloCobro: CicloCobro | null
  ventasAnuales: number
  cuotasActuales: number
  cedula: string
  esRepresentante: boolean | null
  cargo: string
  nombre: string
  correo: string
  celular: string
}

export type Autorizacion = 'centrales' | 'datos' | 'whatsapp' | 'ofertas'
export type Etapa =
  'recibida' | 'identidad' | 'documentos' | 'estudio' | 'decision' | 'firma' | 'desembolso'

export type TipoDocumento =
  'extractos' | 'estados_financieros' | 'declaracion_renta' | 'composicion_accionaria'

export interface Documento {
  estado: 'pendiente' | 'cargando' | 'revisado' | 'observacion'
  archivo?: string
  observacion?: 'tipo' | 'peso' | 'ilegible'
  /** Lo pidió el asesor, fuera de la lista automática. */
  pedidoPorAsesor?: boolean
}

export type Alerta =
  | { tipo: 'cambio_registro'; cambio: TipoCambio; dias: number }
  | { tipo: 'ventas_sin_soporte' }
  | { tipo: 'clientes_concentrados'; porcentaje: number }
  | { tipo: 'rut_inactivo' }
  | { tipo: 'datos_incorrectos'; campos: string[] }
  | { tipo: 'solicita_otra_persona' }
  | { tipo: 'varios_nit' }

/** Datos del registro que el cliente ya puede ver: solo existen tras verificar la identidad. */
export interface DatosEmpresa {
  razonSocial: string
  matricula: string
  fechaMatricula: string
  ciiu: string
  representante: string
  municipio: string | null
}

export interface Socio {
  nombre: string
  participacion: number
}

export interface Expediente {
  id: string
  creado: string
  escenario: string | null
  canal: Canal
  /** Cómo empezó: no cambia aunque después la retome un asesor. Falta en sesiones viejas. */
  origen?: Canal
  /** El asesor llena la solicitud con el cliente al lado. */
  asesorAlLado: boolean
  respuestas: Respuestas
  autorizaciones: Partial<Record<Autorizacion, { fecha: string; version: string }>>
  /** El asesor envió la autorización al celular y el cliente aún no responde. */
  autorizacionEnviada: boolean
  conFng: boolean
  decision: Decision | null
  alertas: Alerta[]
  limiteContacto: string | null
  contactado: string | null
  identidad: { documento: boolean; selfie: boolean; intentosCodigo: number; verificada: boolean }
  actaAportada: boolean
  empresa: DatosEmpresa | null
  socios: Socio[] | null
  documentos: Partial<Record<TipoDocumento, Documento>>
  contadorInvitado: boolean
  hitos: Partial<Record<Etapa, string>>
  demorado: boolean
  oferta: { monto: number; plazo: number; diaPago: number } | null
  firmado: boolean
  cuenta: { banco: string; tipo: 'ahorros' | 'corriente'; numero: string } | null
  /** Se intentó con una cuenta de otro titular: cambiarla exige verificar de nuevo. */
  cuentaRechazada: boolean
  cambioCuentaVerificado: boolean
  desembolso: { referencia: string; fecha: string } | null
  enComite: boolean
  notas: { texto: string; fecha: string }[]
  /** El confeti del cupo sale una sola vez. */
  celebrado: boolean
}

export interface Mensaje {
  id: number
  canal: 'correo' | 'whatsapp' | 'sms'
  para: string
  texto: string
  fecha: string
}

export const VERSION_TEXTOS = '2026-12-v1'

const ahora = () => new Date().toISOString()

/** Todo lo que ocurre después de responder. Si cambia una respuesta de fondo, se empieza de nuevo. */
const sinAnalizar = {
  conFng: false,
  decision: null,
  alertas: [],
  limiteContacto: null,
  contactado: null,
  identidad: { documento: false, selfie: false, intentosCodigo: 0, verificada: false },
  actaAportada: false,
  empresa: null,
  socios: null,
  documentos: {},
  contadorInvitado: false,
  hitos: {},
  demorado: false,
  oferta: null,
  firmado: false,
  cuenta: null,
  cuentaRechazada: false,
  cambioCuentaVerificado: false,
  desembolso: null,
  enComite: false,
  celebrado: false,
} satisfies Partial<Expediente>

/** Cambiar estas respuestas no cambia la decisión. */
const SIN_EFECTO: (keyof Respuestas)[] = [
  'destino',
  'nombre',
  'correo',
  'celular',
  'cargo',
  'cicloCobro',
]

export function expedienteNuevo(): Expediente {
  return {
    ...sinAnalizar,
    id: `K-${Math.floor(100_000 + Math.random() * 900_000)}`,
    creado: ahora(),
    escenario: null,
    canal: 'autogestion',
    origen: 'autogestion',
    asesorAlLado: false,
    respuestas: {
      tipo: null,
      nit: '',
      montoPedido: 0,
      plazo: 24,
      destino: 'capital',
      cicloCobro: null,
      ventasAnuales: 0,
      cuotasActuales: 0,
      cedula: '',
      esRepresentante: null,
      cargo: '',
      nombre: '',
      correo: '',
      celular: '',
    },
    autorizaciones: {},
    autorizacionEnviada: false,
    notas: [],
  }
}

interface Estado {
  actualId: string
  expedientes: Record<string, Expediente>
  mensajes: Mensaje[]
  /** Análisis hechos desde este dispositivo: cuándo y con qué NIT. */
  intentos: { fecha: string; nit: string }[]
  editar: (
    cambio: Partial<Expediente> | ((actual: Expediente) => Partial<Expediente>),
    id?: string,
  ) => void
  responder: (respuestas: Partial<Respuestas>) => void
  abrir: (expediente: Expediente) => void
  guardar: (expedientes: Expediente[]) => void
  registrarIntento: (nit: string) => void
  enviar: (mensaje: Omit<Mensaje, 'id' | 'fecha'>) => void
  reiniciar: () => void
}

function inicial() {
  const expediente = expedienteNuevo()
  return {
    actualId: expediente.id,
    expedientes: { [expediente.id]: expediente },
    mensajes: [] as Mensaje[],
    intentos: [] as Estado['intentos'],
  }
}

/** Vive en sessionStorage: sobrevive a una recarga y se borra al cerrar la pestaña. */
export const useEstado = create<Estado>()(
  persist(
    (set) => ({
      ...inicial(),
      editar: (cambio, id) =>
        set((estado) => {
          const clave = id ?? estado.actualId
          const actual = estado.expedientes[clave]
          if (!actual) return estado
          const parcial = typeof cambio === 'function' ? cambio(actual) : cambio
          return { expedientes: { ...estado.expedientes, [clave]: { ...actual, ...parcial } } }
        }),
      responder: (respuestas) =>
        set((estado) => {
          const actual = estado.expedientes[estado.actualId]!
          const claves = Object.keys(respuestas) as (keyof Respuestas)[]
          const cambiaDecision = claves.some(
            (clave) =>
              !SIN_EFECTO.includes(clave) && respuestas[clave] !== actual.respuestas[clave],
          )
          return {
            expedientes: {
              ...estado.expedientes,
              [actual.id]: {
                ...actual,
                ...(actual.decision && cambiaDecision ? sinAnalizar : {}),
                respuestas: { ...actual.respuestas, ...respuestas },
              },
            },
          }
        }),
      abrir: (expediente) =>
        set((estado) => ({
          actualId: expediente.id,
          expedientes: { ...estado.expedientes, [expediente.id]: expediente },
        })),
      guardar: (nuevos) =>
        set((estado) => ({
          expedientes: {
            ...estado.expedientes,
            ...Object.fromEntries(nuevos.map((expediente) => [expediente.id, expediente])),
          },
        })),
      registrarIntento: (nit) =>
        set((estado) => ({ intentos: [...estado.intentos, { fecha: ahora(), nit }] })),
      enviar: (mensaje) =>
        set((estado) => ({
          mensajes: [
            { ...mensaje, id: estado.mensajes.length + 1, fecha: ahora() },
            ...estado.mensajes,
          ],
        })),
      reiniciar: () => set(inicial()),
    }),
    { name: 'kuota-solicitud', version: 1, storage: createJSONStorage(() => sessionStorage) },
  ),
)

/** Cómo empezó la solicitud: por su cuenta o con un asesor. */
export const origenDe = (expediente: Expediente): Canal => expediente.origen ?? expediente.canal

export const expedienteActual = () => {
  const { expedientes, actualId } = useEstado.getState()
  return expedientes[actualId]!
}

export const useExpediente = () => useEstado((estado) => estado.expedientes[estado.actualId]!)

/** Intentos de las últimas 24 horas. */
export const intentosRecientes = (intentos: Estado['intentos']) =>
  intentos.filter(({ fecha }) => Date.now() - Date.parse(fecha) < 86_400_000)
