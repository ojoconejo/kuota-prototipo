import { textos } from '../content/es-CO'
import { Alert } from '../ui/Alert'
import { ButtonLink } from '../ui/Button'
import { pantallas, type Pantalla } from './pantallas'
import { SolicitudLayout } from './SolicitudLayout'

/** Ocupa el lugar de cada pantalla del flujo hasta que se construye en su fase. */
export function PantallaPendiente({ pantalla }: { pantalla: Pantalla }) {
  const indice = pantallas.indexOf(pantalla)
  const anterior = pantallas[indice - 1]
  const siguiente = pantallas[indice + 1]
  return (
    <SolicitudLayout
      pantalla={pantalla}
      titulo={textos.solicitud[pantalla.ruta]}
      acciones={
        <>
          <ButtonLink variant="secondary" to={anterior ? `/solicitud/${anterior.ruta}` : '/'}>
            {textos.comun.atras}
          </ButtonLink>
          <ButtonLink to={siguiente ? `/solicitud/${siguiente.ruta}` : '/'}>
            {siguiente ? textos.comun.continuar : textos.noEncontrada.volver}
          </ButtonLink>
        </>
      }
    >
      <Alert title={textos.comun.enConstruccion}>{textos.comun.llegaEnFase(pantalla.fase)}</Alert>
    </SolicitudLayout>
  )
}
