import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { configuracionInicial, type Configuracion } from '../motor/configuracion'

export type Rol = 'analista' | 'aprobador'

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
  cambiarRol: (rol: Rol) => void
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
      cambiarRol: (rol) => set({ rol }),
      proponer: (config, motivo) =>
        set(({ rol }) => ({
          borrador: { config, motivo, autor: rol, fecha: new Date().toISOString() },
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
          return { versiones: [...versiones, version], borrador: null }
        }),
      restablecer: () => set({ versiones: [predeterminada], borrador: null }),
    }),
    { name: 'kuota-configuracion', version: 1 },
  ),
)

export const configuracionVigente = () => useConfiguracion.getState().versiones.at(-1)!.config
export const useConfigVigente = () => useConfiguracion((estado) => estado.versiones.at(-1)!.config)
