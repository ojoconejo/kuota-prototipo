import { useCallback, useEffect, useRef, useState } from 'react'

/** Quien pidió menos movimiento ve los valores finales de una vez. */
export const menosMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** true desde la primera vez que el elemento entra en pantalla; no vuelve a false. */
export function useEnVista<T extends Element>(margen = '0px 0px -15% 0px') {
  const [visto, setVisto] = useState(false)
  const observador = useRef<IntersectionObserver | null>(null)
  const ref = useCallback(
    (nodo: T | null) => {
      observador.current?.disconnect()
      if (!nodo) return
      if (typeof IntersectionObserver === 'undefined') {
        setVisto(true)
        return
      }
      observador.current = new IntersectionObserver(
        ([entrada]) => {
          if (!entrada?.isIntersecting) return
          setVisto(true)
          observador.current?.disconnect()
        },
        { rootMargin: margen },
      )
      observador.current.observe(nodo)
    },
    [margen],
  )
  return [ref, visto] as const
}

const salida = (t: number) => 1 - Math.pow(1 - t, 4)

/**
 * Lleva una cifra hacia `destino` con desaceleración, desde `desde`, en cuanto `activo` es true.
 * Si el destino cambia a mitad de camino sigue desde donde iba: las cifras nunca saltan.
 */
export function useCifra(destino: number, { activo = true, desde = 0, duracion = 900 } = {}) {
  const reducido = menosMovimiento()
  const [valor, setValor] = useState(desde)
  const actual = useRef(desde)

  useEffect(() => {
    if (!activo || reducido) return
    const inicio = actual.current
    if (inicio === destino) return
    const comienzo = performance.now()
    let cuadro = 0
    const paso = (ahora: number) => {
      const t = Math.min((ahora - comienzo) / duracion, 1)
      actual.current = inicio + (destino - inicio) * salida(t)
      setValor(actual.current)
      if (t < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [destino, activo, duracion, reducido])

  if (!activo) return desde
  return reducido ? destino : valor
}
