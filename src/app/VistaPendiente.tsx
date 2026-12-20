import { textos } from '../content/es-CO'
import { Alert } from '../ui/Alert'
import { PageShell } from './PageShell'

export function VistaPendiente({ titulo, fase }: { titulo: string; fase: number }) {
  return (
    <PageShell titulo={titulo}>
      <Alert title={textos.comun.enConstruccion}>{textos.comun.llegaEnFase(fase)}</Alert>
    </PageShell>
  )
}
