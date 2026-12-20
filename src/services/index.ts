import { divipola, rues } from './reales'
import { escenarioDe, simulados } from './simulados'
import { fallo, type Resultado, type Servicios } from './tipos'

export type ModoDatos = 'hybrid' | 'mock'
export interface Fallos {
  rues: boolean
  identidad: boolean
  documento: boolean
}

export const modoInicial: ModoDatos = import.meta.env.VITE_DATA_MODE === 'mock' ? 'mock' : 'hybrid'

/** Lo ajusta el panel de demo. */
export const ajustes: { modo: ModoDatos; fallos: Fallos } = {
  modo: modoInicial,
  fallos: { rues: false, identidad: false, documento: false },
}

async function conRespaldo<T>(
  fuente: string,
  real: () => Promise<Resultado<T>>,
  simulado: () => Promise<Resultado<T>>,
) {
  if (ajustes.modo === 'mock') return simulado()
  const respuesta = await real()
  if (respuesta.ok) return respuesta
  console.warn(`${fuente}: ${respuesta.error.message}. Se usan datos simulados.`)
  return simulado()
}

export const servicios: Servicios = {
  ...simulados,
  rues(nit, cedula) {
    const simulado = () => simulados.rues(nit, cedula)
    const agotado = () => Promise.resolve(fallo('TIEMPO_AGOTADO', 'Tiempo agotado (simulado)'))
    if (ajustes.fallos.rues) return conRespaldo('RUES', agotado, simulado)
    return escenarioDe(nit) ? simulado() : conRespaldo('RUES', () => rues(nit, cedula), simulado)
  },
  divipola: () => conRespaldo('DIVIPOLA', divipola, simulados.divipola),
  identidad: (nit) =>
    ajustes.fallos.identidad
      ? Promise.resolve(fallo('NO_DISPONIBLE', 'Proveedor de identidad caído (simulado)'))
      : simulados.identidad(nit),
}
