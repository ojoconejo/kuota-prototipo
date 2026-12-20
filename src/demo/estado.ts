import { create } from 'zustand'
import { ajustes, modoInicial, type Fallos, type ModoDatos } from '../services'

interface EstadoDemo {
  modo: ModoDatos
  fallos: Fallos
  oculto: boolean
  cambiar: (cambio: Partial<Pick<EstadoDemo, 'modo' | 'fallos' | 'oculto'>>) => void
}

const inicial = {
  modo: modoInicial,
  fallos: { rues: false, identidad: false, documento: false },
  oculto: false,
}

/** No se guarda en el navegador: al recargar, la demo vuelve a empezar limpia. */
export const useDemo = create<EstadoDemo>()((set) => ({
  ...inicial,
  cambiar: (cambio) => set(cambio),
}))

useDemo.subscribe(({ modo, fallos }) => Object.assign(ajustes, { modo, fallos }))

export const reiniciarDemo = () => useDemo.setState(inicial)
