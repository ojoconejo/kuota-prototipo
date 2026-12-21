import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { configuracionInicial, type Configuracion } from '../motor/configuracion'

export type Rol = 'analista' | 'aprobador'
/** Quién usa las vistas internas. El asesor no entra al administrador. */
export type RolInterno = 'asesor' | Rol

export interface Borrador {
  config: Configuracion
  autor: Rol
  fecha: string
  motivo: string
}

export interface Version {
  numero: number
  config: Configuracion
  autor: Rol | null
  aprobador: Rol | null
  fecha: string
  motivo: string
}

interface EstadoConfiguracion {
  rol: Rol
  versiones: Version[]
  borrador: Borrador | null
  /** Cambios hechos y aún sin proponer. null: no hay ninguno. */
  edicion: Configuracion | null
  cambiarRol: (rol: Rol) => void
  editar: (config: Configuracion) => void
  descartarEdicion: () => void
  proponer: (config: Configuracion, motivo: string) => void
  descartar: () => void
  publicar: () => void
  restablecer: () => void
}

const predeterminada: Version = {
  numero: 1,
  config: configuracionInicial,
  autor: null,
  aprobador: null,
  fecha: '2026-12-20T15:00:00.000Z',
  motivo: '',
}

/** Doble aprobación: publica un Aprobador, y nunca su propia propuesta. */
export const puedePublicar = (rol: Rol, borrador: Borrador | null) =>
  rol === 'aprobador' && borrador !== null && borrador.autor !== rol

/** No contiene datos personales, por eso puede quedarse en localStorage. */
export const useConfiguracion = create<EstadoConfiguracion>()(
  persist(
    (set) => ({
      rol: 'analista',
      versiones: [predeterminada],
      borrador: null,
      edicion: null,
      cambiarRol: (rol) => set({ rol }),
      editar: (config) => set({ edicion: config }),
      descartarEdicion: () => set({ edicion: null }),
      proponer: (config, motivo) =>
        set(({ rol }) => ({
          borrador: { config, motivo, autor: rol, fecha: new Date().toISOString() },
          edicion: null,
        })),
      descartar: () => set({ borrador: null }),
      publicar: () =>
        set(({ rol, borrador, versiones }) => {
          if (!borrador || !puedePublicar(rol, borrador)) return {}
          const version: Version = {
            ...borrador,
            numero: versiones.length + 1,
            aprobador: rol,
            fecha: new Date().toISOString(),
          }
          // Lo que se editaba partía de la versión anterior: se empieza de la nueva.
          return { versiones: [...versiones, version], borrador: null, edicion: null }
        }),
      restablecer: () => set({ versiones: [predeterminada], borrador: null, edicion: null }),
    }),
    { name: 'kuota-configuracion', version: 1 },
  ),
)

export const configuracionVigente = () => useConfiguracion.getState().versiones.at(-1)!.config
export const useConfigVigente = () => useConfiguracion((estado) => estado.versiones.at(-1)!.config)

/** La configuración que se está editando: la vigente más los cambios sin proponer. */
export const useEdicion = () =>
  useConfiguracion((estado) => estado.edicion ?? estado.versiones.at(-1)!.config)
