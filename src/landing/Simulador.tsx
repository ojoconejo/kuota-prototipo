import { useState } from 'react'
import { useNavigate } from 'react-router'
import { textos } from '../content/es-CO'
import { useConfigVigente } from '../estado/configuracion'
import type { Destino } from '../estado/expediente'
import { formatoFrase, formatoHablado, formatoPesos, formatoPorcentaje } from '../lib/dinero'
import { cuota } from '../motor/calculo'
import { techoTasa } from '../motor/configuracion'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { DigitsField } from '../ui/DigitsField'
import { Select } from '../ui/Field'
import { PillOptions } from '../ui/PillOptions'
import { empezarSolicitud } from './empezar'

const t = textos.landing.simulador
const { destinos, meses } = textos.comun

export const opcionesPlazo = [6, 12, 18, 24, 36].map((value) => ({ value, label: meses(value) }))
export const opcionesDestino = Object.entries(destinos).map(([value, label]) => ({ value, label }))

function Dato({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <div className="border-b border-pebble pb-16">
      <dt className="text-body-sm text-slate">{nombre}</dt>
      <dd className="font-display text-subheading font-bold tabular-nums sm:text-heading-sm">
        {valor}
      </dd>
    </div>
  )
}

export function Simulador() {
  const navigate = useNavigate()
  const { tasas, reglas } = useConfigVigente()
  const { montoMin, montoMax } = reglas
  const [monto, setMonto] = useState(120_000_000)
  const [plazo, setPlazo] = useState(24)
  const [destino, setDestino] = useState<Destino>('capital')

  const { errores } = textos
  const error =
    monto < montoMin
      ? errores.montoBajo(formatoFrase(montoMin))
      : monto > montoMax
        ? errores.montoAlto(formatoFrase(montoMax))
        : undefined
  const valido = Math.min(Math.max(monto, montoMin), montoMax)
  const [piso, techo] = [tasas.piso, techoTasa(tasas)]
  const cuotas = [piso, techo].map((tasa) => Math.round(cuota(valido, tasa, plazo))) as [
    number,
    number,
  ]
  const rango = (valores: [number, number]) =>
    t.rango(formatoPesos(valores[0]), formatoPesos(valores[1]))

  return (
    <div className="grid gap-24 lg:grid-cols-2">
      <div className="flex flex-col gap-32">
        <div className="flex flex-col gap-16">
          <DigitsField
            label={t.monto}
            prefix="$"
            value={monto ? String(monto) : ''}
            onValueChange={(digitos) => setMonto(Number(digitos))}
            maxDigits={10}
            hint={t.rangoMonto(formatoFrase(montoMin), formatoFrase(montoMax))}
            error={error}
          />
          <input
            type="range"
            aria-label={t.montoDeslizador}
            aria-valuetext={formatoHablado(valido)}
            min={montoMin}
            max={montoMax}
            step={5_000_000}
            value={valido}
            onChange={(event) => setMonto(event.target.valueAsNumber)}
            className="h-44 w-full cursor-pointer accent-aqua-deep"
          />
        </div>
        <PillOptions
          legend={t.plazo}
          name="plazo-simulador"
          options={opcionesPlazo}
          value={plazo}
          onChange={setPlazo}
        />
        <Select
          label={t.destino}
          options={opcionesDestino}
          value={destino}
          onChange={(event) => setDestino(event.target.value as Destino)}
        />
      </div>
      <Card className="flex flex-col gap-24 sm:p-32">
        <dl className="flex flex-col gap-16">
          <Dato nombre={t.cuota} valor={rango(cuotas)} />
          <Dato
            nombre={t.tasa}
            valor={t.rango(formatoPorcentaje(piso), formatoPorcentaje(techo))}
          />
          <Dato nombre={t.total} valor={rango([cuotas[0] * plazo, cuotas[1] * plazo])} />
        </dl>
        <p className="text-body-sm text-ash">
          {t.aviso(formatoPorcentaje(piso), formatoPorcentaje(techo))}
        </p>
        <Button
          className="mt-auto"
          onClick={() => void navigate(empezarSolicitud({ montoPedido: valido, plazo, destino }))}
        >
          {t.boton}
        </Button>
      </Card>
    </div>
  )
}
