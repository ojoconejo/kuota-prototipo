import { Building2, Store } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { PageShell } from '../app/PageShell'
import { textos } from '../content/es-CO'
import { Alert } from './Alert'
import { Button } from './Button'
import { Card } from './Card'
import { Checkbox } from './Checkbox'
import { Field, Select } from './Field'
import { Money } from './Money'
import { OptionCards } from './OptionCards'
import { Stepper } from './Stepper'

const t = textos.componentes

const tiposDeSolicitante = [
  { value: 'empresa', title: t.empresa, description: t.empresaDetalle, icon: Building2 },
  { value: 'persona', title: t.persona, icon: Store },
] as const

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-24">
      <h2 className="text-heading-sm">{titulo}</h2>
      {children}
    </section>
  )
}

/** Muestrario de los componentes del sistema, para revisarlos de un vistazo. */
export function Componentes() {
  const [solicitante, setSolicitante] = useState<'empresa' | 'persona' | null>(null)
  return (
    <PageShell titulo={t.titulo} className="max-w-720">
      <p className="mb-40 text-slate">{t.descripcion}</p>
      <div className="flex flex-col gap-56 pb-40">
        <Seccion titulo={t.botones}>
          <div className="flex flex-wrap items-start gap-16">
            <Button>{t.primario}</Button>
            <Button variant="secondary">{t.secundario}</Button>
            <Button disabledReason={t.motivoInactivo}>{t.inactivo}</Button>
          </div>
          <div className="flex flex-wrap gap-16 rounded-2xl bg-kuota-navy p-24">
            <Button size="lg">{t.primario}</Button>
            <Button size="lg" variant="ghost">
              {t.fantasma}
            </Button>
          </div>
        </Seccion>

        <Seccion titulo={t.campos}>
          <Field label={t.nombre} autoComplete="name" />
          <Field label={t.correo} hint={t.ayudaCorreo} type="email" autoComplete="email" />
          <Field label={t.ventas} prefix="$" inputMode="numeric" />
          <Field label={t.nit} error={t.errorNit} inputMode="numeric" defaultValue="900.111.112" />
          <Select label={t.plazo} placeholder={t.eligePlazo} options={t.plazos} defaultValue="" />
        </Seccion>

        <Seccion titulo={t.seleccion}>
          <OptionCards
            legend={t.paraQuien}
            name="solicitante"
            options={tiposDeSolicitante}
            value={solicitante}
            onChange={setSolicitante}
          />
          <Checkbox label={t.casilla} />
        </Seccion>

        <Seccion titulo={t.alertas}>
          {t.alertasEjemplo.map(({ tone, titulo, texto }) => (
            <Alert key={tone} tone={tone} title={titulo}>
              {texto}
            </Alert>
          ))}
        </Seccion>

        <Seccion titulo={t.pasos}>
          {([1, 2, 3, 4] as const).map((tramo) => (
            // En navy: el amarillo aparece una sola vez por pantalla.
            <Stepper key={tramo} current={tramo} highlight={tramo === 2 ? 'yellow' : 'navy'} />
          ))}
        </Seccion>

        <Seccion titulo={t.monto}>
          <Card>
            <p className="text-caption text-ash">{t.montoAntetitulo}</p>
            <p className="my-16 font-display text-amount font-bold">
              <Money value={120_000_000} />
            </p>
            <p className="text-caption text-ash">{t.montoAviso}</p>
          </Card>
        </Seccion>
      </div>
    </PageShell>
  )
}
