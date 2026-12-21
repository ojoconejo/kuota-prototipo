import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { textos } from '../content/es-CO'
import { useConfigVigente } from '../estado/configuracion'
import type { Destino } from '../estado/expediente'
import { formatoFrase, formatoPesos, formatoPorcentaje } from '../lib/dinero'
import { useCifra } from '../lib/movimiento'
import { cuota } from '../motor/calculo'
import { techoTasa } from '../motor/configuracion'
import { Button } from '../ui/Button'
import { DigitsField } from '../ui/DigitsField'
import { Select } from '../ui/Field'
import { Slider } from '../ui/Slider'
import { PillOptions } from '../ui/PillOptions'
import { empezarSolicitud } from './empezar'

const t = textos.landing.simulador
const { destinos, meses } = textos.comun

export const opcionesPlazo = [6, 12, 18, 24, 36].map((value) => ({ value, label: meses(value) }))
export const opcionesDestino = Object.entries(destinos).map(([value, label]) => ({ value, label }))

/** Cifra que viaja hasta su nuevo valor cuando cambian el monto o el plazo. */
function Cifra({ valor }: { valor: number }) {
  const [inicial] = useState(valor)
  return <>{formatoPesos(Math.round(useCifra(valor, { desde: inicial, duracion: 500 })))}</>
}

function Dato({
  nombre,
  valor,
  final,
  grande,
}: {
  nombre: string
  valor: ReactNode
  /** Lo que oye el lector de pantalla: el valor final, no los intermedios. */
  final: string
  grande?: boolean
}) {
  return (
    <div className="border-b border-mist-white/12 pb-16">
      <dt className="text-body-sm text-mist-white/75">{nombre}</dt>
      <dd
        className={`flex items-baseline gap-8 font-display font-bold tabular-nums ${grande ? 'text-heading-sm text-aqua sm:text-heading' : 'text-subheading sm:text-heading-sm'}`}
      >
        <span className="font-sans text-body-sm font-medium text-mist-white/75">{t.desde}</span>
        <span aria-hidden>{valor}</span>
        <span className="sr-only">{final}</span>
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
  // Solo los mínimos, con la tasa más baja: el estudio los revisa al final.
  const cuotaMinima = Math.round(cuota(valido, piso, plazo))
  const totalMinimo = cuotaMinima * plazo

  return (
    <div className="grid gap-24 lg:grid-cols-2">
      <div className="flex flex-col gap-32 rounded-2xl border border-pebble bg-pure-white p-24 sm:p-40">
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
          <Slider
            label={t.montoDeslizador}
            min={montoMin}
            max={montoMax}
            step={5_000_000}
            value={valido}
            onChange={setMonto}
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
          onChange={(valor) => setDestino(valor as Destino)}
        />
      </div>
      <div className="relative isolate flex flex-col gap-24 overflow-hidden rounded-2xl fondo-noche p-24 text-mist-white sm:p-40">
        <div aria-hidden className="absolute inset-0 -z-10 grano" />
        <dl className="flex flex-col gap-16">
          <Dato
            grande
            nombre={t.cuota}
            final={formatoPesos(cuotaMinima)}
            valor={<Cifra valor={cuotaMinima} />}
          />
          <Dato nombre={t.tasa} final={formatoPorcentaje(piso)} valor={formatoPorcentaje(piso)} />
          <Dato
            nombre={t.total}
            final={formatoPesos(totalMinimo)}
            valor={<Cifra valor={totalMinimo} />}
          />
        </dl>
        <p className="rounded-xl border border-aqua/30 bg-aqua/10 px-16 py-12 text-body-sm text-mist-white">
          {t.revision}
        </p>
        <p className="text-body-sm text-mist-white/75">
          {t.aviso(formatoPorcentaje(piso), formatoPorcentaje(techo))}
        </p>
        <Button
          flecha
          className="mt-auto"
          onClick={() => void navigate(empezarSolicitud({ montoPedido: valido, plazo, destino }))}
        >
          {t.boton}
        </Button>
      </div>
    </div>
  )
}
