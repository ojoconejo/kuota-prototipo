/** Número estable entre 0 y 1 para un texto (FNV-1a con mezcla final). */
export function azar(semilla: string) {
  let h = 0x811c9dc5
  for (const letra of semilla) h = Math.imul(h ^ letra.codePointAt(0)!, 0x01000193)
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32
}
