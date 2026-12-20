import type { Documento } from '../estado/expediente'
import { ajustes } from '.'

const TIPOS = ['application/pdf', 'image/jpeg', 'image/png']
const PESO_MAXIMO = 10 * 1024 * 1024

/** Revisión inmediata simulada. El archivo no sale del navegador ni se guarda: solo su nombre. */
export async function revisarArchivo(archivo: File): Promise<Documento> {
  const base = { archivo: archivo.name }
  if (!TIPOS.includes(archivo.type)) return { ...base, estado: 'observacion', observacion: 'tipo' }
  if (archivo.size > PESO_MAXIMO) return { ...base, estado: 'observacion', observacion: 'peso' }
  await new Promise((listo) => setTimeout(listo, 1000))
  return ajustes.fallos.documento
    ? { ...base, estado: 'observacion', observacion: 'ilegible' }
    : { ...base, estado: 'revisado' }
}
