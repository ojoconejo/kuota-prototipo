import { useState } from 'react'
import { textos } from '../../content/es-CO'
import { useConfigVigente } from '../../estado/configuracion'
import { useEstado, useExpediente } from '../../estado/expediente'
import { desdeISO, fechaLarga } from '../../lib/calendario'
import { formatoFrase, formatoPorcentaje } from '../../lib/dinero'
import { diaPagoSugerido, tasaMensual } from '../../motor/calculo'
import { ContactoAsesor } from '../../landing/ContactoAsesor'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { DigitsField } from '../../ui/DigitsField'
import { Select } from '../../ui/Field'
import { Money } from '../../ui/Money'
import { PillOptions } from '../../ui/PillOptions'
import { TextButton } from '../../ui/TextButton'
import { montoMaximoA, planDeOferta, plazosDisponibles, puedeEmitir, tasaVigente } from '../oferta'
import { Paso } from '../Paso'
import { usePaso } from '../usePaso'

const t = textos.solicitud.oferta
const dias = [1, 5, 10, 15, 20, 25].map((dia) => ({ value: String(dia), label: t.dia(dia) }))

export function TablaPlan({ plan }: { plan: ReturnType<typeof planDeOferta> }) {
  const c = t.columnas
  return (
    // Enfocable: en pantallas angostas se desplaza de lado también con el teclado.
    <div
      tabIndex={0}
      role="region"
      aria-label={t.planTitulo}
      className="mt-8 max-h-400 overflow-auto rounded-xl border border-pebble bg-pure-white"
    >
      <table className="w-full min-w-640 text-right text-body-sm tabular-nums">
        <thead className="sticky top-0 bg-aqua-mist">
          <tr>
            {Object.values(c).map((columna, i) => (
              <th
                key={columna}
                scope="col"
                className={`px-12 py-12 font-semibold ${i < 2 ? 'text-left' : ''}`}
              >
                {columna}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-pebble">
          {plan.filas.map((fila) => (
            <tr key={fila.numero}>
              <th scope="row" className="px-12 py-8 text-left font-medium">
                {fila.numero}
              </th>
              <td className="px-12 py-8 text-left whitespace-nowrap">
                {fechaLarga(desdeISO(fila.fecha))}
              </td>
              {[fila.capital, fila.interes, fila.seguro + fila.fng, fila.total, fila.saldo].map(
                (valor, i) => (
                  <td key={i} className="px-12 py-8">
                    <Money value={valor} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Oferta() {
  const { siguiente } = usePaso('oferta')
  const expediente = useExpediente()
  const config = useConfigVigente()
  const { decision, respuestas, oferta } = expediente
  const [monto, setMonto] = useState(oferta?.monto ?? decision?.monto ?? 0)
  const [plazo, setPlazo] = useState(oferta?.plazo ?? decision?.plazo ?? 0)
  const [diaPago, setDiaPago] = useState(
    oferta?.diaPago ?? diaPagoSugerido(respuestas.cicloCobro ?? 'contado'),
  )
  const [ajustando, setAjustando] = useState(false)
  const [asesor, setAsesor] = useState(false)
  if (!decision) return null

  const minimo = Math.min(config.reglas.montoMin, decision.monto)
  const maximo = montoMaximoA(expediente, config, plazo)
  const fueraDeRango = monto < minimo || monto > maximo
  const emitible = puedeEmitir(config)
  const tasa = tasaVigente(expediente, config)
  const elegida = { monto: Math.min(Math.max(monto, minimo), maximo), plazo, diaPago }
  const plan = planDeOferta(expediente, config, elegida)
  const primera = plan.filas[0]!

  if (!emitible) {
    return (
      <Paso ruta="oferta" titulo={t.titulo}>
        <Alert tone="warning" title={t.bloqueada}>
          {t.bloqueadaTexto}
        </Alert>
      </Paso>
    )
  }

  const costos = [
    { nombre: t.costos.capital, valor: elegida.monto },
    { nombre: t.costos.intereses, valor: plan.intereses },
    ...(plan.fng > 0 ? [{ nombre: t.costos.fng, valor: plan.fng }] : []),
    { nombre: t.costos.seguro, valor: plan.seguro },
  ]

  return (
    <Paso
      ruta="oferta"
      titulo={t.titulo}
      boton={t.aceptar}
      falta={fueraDeRango && t.corregir}
      onSubmit={() => {
        useEstado.getState().editar({ oferta: elegida })
        siguiente()
      }}
    >
      <Card className="flex flex-col gap-24 sm:p-32">
        <div aria-live="polite">
          <p className="text-body-sm text-slate">{t.monto}</p>
          <p className="font-display text-heading-lg font-bold sm:text-display">
            <Money value={elegida.monto} />
          </p>
        </div>
        <dl className="grid gap-x-24 gap-y-16 sm:grid-cols-2">
          <div>
            <dt className="text-body-sm text-slate">{t.cuota}</dt>
            <dd className="text-subheading font-semibold">
              <Money value={primera.total} />
            </dd>
            <dd className="text-body-sm text-ash">{t.cuotaAyuda}</dd>
          </div>
          <div>
            <dt className="text-body-sm text-slate">{t.plazo}</dt>
            <dd className="text-subheading font-semibold">{textos.comun.meses(plazo)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-body-sm text-slate">{t.tasa}</dt>
            <dd className="font-semibold">
              {t.tasaValor(formatoPorcentaje(tasa), formatoPorcentaje(tasaMensual(tasa)))}
            </dd>
          </div>
        </dl>
        {ajustando ? (
          <div className="flex flex-col gap-24 border-t border-pebble pt-24">
            <PillOptions
              legend={t.plazo}
              name="plazo-oferta"
              options={plazosDisponibles(expediente, config).map((value) => ({
                value,
                label: textos.comun.meses(value),
              }))}
              value={plazo}
              onChange={setPlazo}
            />
            <DigitsField
              label={t.ajustarMonto}
              prefix="$"
              value={monto ? String(monto) : ''}
              onValueChange={(digitos) => setMonto(Number(digitos))}
              hint={fueraDeRango ? undefined : t.limite(formatoFrase(minimo), formatoFrase(maximo))}
              error={
                fueraDeRango ? t.limite(formatoFrase(minimo), formatoFrase(maximo)) : undefined
              }
            />
          </div>
        ) : (
          <div className="flex flex-wrap gap-x-24 gap-y-8">
            <Button variant="secondary" onClick={() => setAjustando(true)}>
              {t.ajustar}
            </Button>
            <TextButton onClick={() => setAsesor(true)}>{t.asesor}</TextButton>
          </div>
        )}
      </Card>
      <Select
        label={t.diaPago}
        hint={t.diaPagoAyuda}
        options={dias}
        value={String(diaPago)}
        onChange={(event) => setDiaPago(Number(event.target.value))}
      />
      <section>
        <h2 className="mb-16 text-heading-sm">{t.costo}</h2>
        <dl>
          {costos.map(({ nombre, valor }) => (
            <div key={nombre} className="flex justify-between gap-16 border-b border-pebble py-8">
              <dt className="text-slate">{nombre}</dt>
              <dd>
                <Money value={valor} />
              </dd>
            </div>
          ))}
          <div className="flex justify-between gap-16 py-12 font-semibold">
            <dt>{t.costos.total}</dt>
            <dd>
              <Money value={plan.total} />
            </dd>
          </div>
        </dl>
      </section>
      <details>
        <summary className="inline-flex min-h-44 cursor-pointer items-center font-medium text-aqua-deep underline underline-offset-4">
          {t.plan}
        </summary>
        <TablaPlan plan={plan} />
      </details>
      {asesor && <ContactoAsesor onClose={() => setAsesor(false)} />}
    </Paso>
  )
}
