import { useNavigate } from 'react-router'
import { expedienteActual } from '../estado/expediente'
import { vecina, type Ruta } from './pantallas'

/** Navegación del flujo. Lee el estado al momento de moverse, ya con lo recién guardado. */
export function usePaso(ruta: Ruta) {
  const navigate = useNavigate()
  const ir = (destino: Ruta | null, replace = false) =>
    void navigate(destino ? `/solicitud/${destino}` : '/', { replace })
  return {
    ir,
    siguiente: () => ir(vecina(expedienteActual(), ruta, 1)),
    atras: () => ir(vecina(expedienteActual(), ruta, -1)),
  }
}
