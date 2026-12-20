import { aRegistro, elegirFila, type FilaRues } from './registro'
import { fallo, type Municipio, type RegistroEmpresa, type Resultado } from './tipos'

const BASE = 'https://www.datos.gov.co/resource'
const ESPERA_MAXIMA = 6000

async function consultar<T>(
  recurso: string,
  parametros: Record<string, string>,
): Promise<Resultado<T[]>> {
  // El token es opcional: solo amplía el cupo de consultas.
  const token = import.meta.env.VITE_SOCRATA_TOKEN as string | undefined
  try {
    const respuesta = await fetch(`${BASE}/${recurso}.json?${new URLSearchParams(parametros)}`, {
      signal: AbortSignal.timeout(ESPERA_MAXIMA),
      headers: token ? { 'X-App-Token': token } : {},
    })
    if (!respuesta.ok) return fallo('NO_DISPONIBLE', `datos.gov.co respondió ${respuesta.status}`)
    const filas: unknown = await respuesta.json()
    return Array.isArray(filas)
      ? { ok: true, data: filas as T[] }
      : fallo('RESPUESTA_INVALIDA', 'datos.gov.co no devolvió una lista')
  } catch (error) {
    const agotado = error instanceof DOMException && error.name === 'TimeoutError'
    return fallo(agotado ? 'TIEMPO_AGOTADO' : 'NO_DISPONIBLE', 'No hubo respuesta de datos.gov.co')
  }
}

export async function rues(
  nit: string,
  cedula: string,
): Promise<Resultado<RegistroEmpresa | null>> {
  const respuesta = await consultar<FilaRues>('c82u-588k', {
    numero_identificacion: nit,
    $limit: '50',
  })
  if (!respuesta.ok) return respuesta
  const fila = elegirFila(respuesta.data)
  return { ok: true, data: fila && aRegistro(fila, cedula) }
}

export const divipola = () =>
  consultar<Municipio>('gdxc-w37w', {
    $select: 'cod_dpto,dpto,cod_mpio,nom_mpio',
    $order: 'dpto,nom_mpio',
    $limit: '2000',
  })
