import { useMemo, useState } from 'react'
import { textos } from '../content/es-CO'
import { useConfigVigente } from '../estado/configuracion'
import { useEstado } from '../estado/expediente'
import { desdeISO, fechaLarga } from '../lib/calendario'
import { formatoFrase, formatoPesos, formatoPorcentaje } from '../lib/dinero'
import { useEnVista } from '../lib/movimiento'
import { Card } from '../ui/Card'
import { historial, type Mes } from './historial'
import { Origen } from './Origen'

const t = textos.asesor.desembolsos
const MILLON = 1_000_000
const ALTO = 220
const millones = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })
const eje = (monto: number) => t.millones(millones.format(monto / MILLON))

/** Un paso redondo (1, 2, 2,5 o 5 por una potencia de 10) para unas 4 líneas guía. */
function pasoRedondo(maximo: number) {
  const bruto = maximo / 4
  const potencia = 10 ** Math.floor(Math.log10(bruto))
  return potencia * ([1, 2, 2.5, 5, 10].find((f) => f * potencia >= bruto) ?? 10)
}

/** Columnas por mes: una sola serie, sin leyenda. Cada columna es un botón que abre su mes. */
function Grafica({
  meses,
  elegido,
  onElegir,
}: {
  meses: Mes[]
  elegido: string
  onElegir: (clave: string) => void
}) {
  const [ref, visto] = useEnVista<HTMLDivElement>()
  const paso = pasoRedondo(Math.max(...meses.map(({ total }) => total)))
  const tope = paso * Math.ceil(Math.max(...meses.map(({ total }) => total)) / paso)
  const lineas = Array.from({ length: Math.round(tope / paso) + 1 }, (_, i) => i * paso)

  return (
    <div ref={ref} className="flex gap-12">
      {/* Eje: solo números redondos; el resto lo dicen el botón y la tabla. */}
      <div aria-hidden className="relative w-56 shrink-0" style={{ height: ALTO }}>
        {lineas.map((valor) => (
          <span
            key={valor}
            className="absolute right-0 -translate-y-1/2 text-caption text-ash tabular-nums"
            style={{ bottom: (valor / tope) * ALTO }}
          >
            {eje(valor)}
          </span>
        ))}
      </div>
      {/* En el celular la gráfica se desliza de lado: cada mes sigue siendo fácil de tocar. */}
      <div
        role="region"
        aria-label={t.titulo}
        className="min-w-0 flex-1 max-sm:-mt-40 max-sm:overflow-x-auto max-sm:pt-40"
      >
        <div className="max-sm:min-w-480">
          <div className="relative" style={{ height: ALTO }}>
            {lineas.map((valor) => (
              <span
                key={valor}
                aria-hidden
                className={`absolute inset-x-0 h-px ${valor === 0 ? 'bg-field' : 'bg-pebble'}`}
                style={{ bottom: (valor / tope) * ALTO }}
              />
            ))}
            <div className="absolute inset-0 grid grid-cols-12">
              {meses.map((mes, i) => {
                const actual = mes.clave === elegido
                const alto = (mes.total / tope) * ALTO
                return (
                  <button
                    key={mes.clave}
                    type="button"
                    aria-pressed={actual}
                    aria-label={t.mes(mes.nombre, formatoFrase(mes.total), mes.desembolsos.length)}
                    onClick={() => onElegir(mes.clave)}
                    className="group relative flex cursor-pointer items-end justify-center outline-none focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-aqua-deep"
                  >
                    {/* Franja de fondo: el blanco de toda la columna también se puede tocar. */}
                    <span
                      aria-hidden
                      className={`absolute inset-x-2 inset-y-0 rounded-xl transition-colors ${actual ? 'bg-aqua-mist' : 'group-hover:bg-aqua-mist/60'}`}
                    />
                    <span
                      aria-hidden
                      className={`relative w-full max-w-24 origin-bottom rounded-t-[4px] transition-colors duration-200 ${
                        actual ? 'bg-kuota-navy' : 'bg-aqua-deep group-hover:bg-kuota-navy'
                      } ${visto ? 'animate-crecer' : 'scale-y-0'}`}
                      style={{ height: alto, animationDelay: `${i * 45}ms` }}
                    />
                    {/* El valor va solo sobre el mes elegido; el de los demás, en la ayuda al pasar. */}
                    {/* Con CSS: es adorno; el nombre del botón ya dice la cifra completa. */}
                    {actual && (
                      <span
                        aria-hidden
                        data-valor={eje(mes.total)}
                        className="absolute z-10 -translate-y-8 rounded-full bg-kuota-navy px-8 py-2 text-caption font-semibold whitespace-nowrap text-mist-white tabular-nums before:content-[attr(data-valor)]"
                        style={{ bottom: alto }}
                      />
                    )}
                    {!actual && (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute z-20 hidden -translate-y-8 flex-col rounded-xl border border-pebble bg-pure-white px-12 py-8 text-left whitespace-nowrap group-hover:flex"
                        style={{ bottom: alto }}
                      >
                        <span className="text-caption text-slate capitalize">{mes.nombre}</span>
                        <span className="text-body-sm font-semibold tabular-nums">
                          {formatoFrase(mes.total)}
                        </span>
                        <span className="text-caption text-ash">
                          {t.cantidad(mes.desembolsos.length)}
                        </span>
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
          <div aria-hidden className="mt-8 grid grid-cols-12">
            {meses.map((mes) => (
              <span
                key={mes.clave}
                className={`text-center text-caption capitalize ${mes.clave === elegido ? 'font-semibold text-kuota-navy' : 'text-ash'}`}
              >
                {mes.corto}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function DetalleMes({ mes }: { mes: Mes }) {
  const { perfiles } = useConfigVigente()
  const c = t.columnas
  const cantidad = mes.desembolsos.length
  const conAsesor = mes.desembolsos.filter(({ origen }) => origen === 'asistido').length
  const resumen = [
    { nombre: t.resumen.total, valor: formatoFrase(mes.total) },
    { nombre: t.resumen.cantidad, valor: String(cantidad) },
    {
      nombre: t.resumen.promedio,
      valor: formatoFrase(Math.round(mes.total / cantidad / MILLON) * MILLON),
    },
    {
      nombre: t.resumen.conAsesor,
      valor: formatoPorcentaje(Math.round((conAsesor / cantidad) * 100) / 100),
    },
  ]
  return (
    <div className="flex flex-col gap-24 border-t border-pebble pt-24">
      <h3 className="text-subheading first-letter:uppercase">{t.detalle(mes.nombre)}</h3>
      <dl className="grid grid-cols-2 gap-16 md:grid-cols-4">
        {resumen.map(({ nombre, valor }) => (
          <div key={nombre} className="rounded-xl bg-aqua-mist px-16 py-12">
            <dt className="text-body-sm text-slate">{nombre}</dt>
            <dd className="font-display text-subheading font-bold tabular-nums sm:text-heading-sm">
              {valor}
            </dd>
          </div>
        ))}
      </dl>
      <div
        tabIndex={0}
        role="region"
        aria-label={t.tabla(mes.nombre)}
        className="overflow-x-auto rounded-xl border border-pebble"
      >
        <table className="w-full min-w-720 text-left text-body-sm">
          <caption className="sr-only">{t.tabla(mes.nombre)}</caption>
          <thead className="bg-aqua-mist">
            <tr>
              {[c.cliente, c.perfil, c.monto, c.plazo, c.tasa, c.origen, c.fecha].map((nombre) => (
                <th
                  key={nombre}
                  scope="col"
                  className={`px-16 py-10 font-semibold ${nombre === c.monto || nombre === c.tasa ? 'text-right' : ''}`}
                >
                  {nombre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-pebble">
            {mes.desembolsos.map((d) => (
              <tr key={d.id} className="transition-colors hover:bg-mist-white">
                <th scope="row" className="px-16 py-10 font-medium whitespace-nowrap">
                  {d.cliente}
                  <span className="block text-caption font-normal text-ash">{d.ciudad}</span>
                </th>
                <td className="px-16 py-10">
                  {perfiles.find(({ id }) => id === d.perfilId)?.nombre ?? textos.asesor.sinPerfil}
                </td>
                <td className="px-16 py-10 text-right font-semibold tabular-nums">
                  {formatoPesos(d.monto)}
                </td>
                <td className="px-16 py-10 whitespace-nowrap">{textos.comun.meses(d.plazo)}</td>
                <td className="px-16 py-10 text-right tabular-nums">
                  {formatoPorcentaje(d.tasaEA)}
                </td>
                <td className="px-16 py-10">
                  <Origen origen={d.origen} />
                </td>
                <td className="px-16 py-10 whitespace-nowrap text-slate">
                  {fechaLarga(desdeISO(d.fecha))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function Desembolsos({ id }: { id?: string }) {
  const expedientes = useEstado((estado) => estado.expedientes)
  const meses = useMemo(() => historial(new Date(), Object.values(expedientes)), [expedientes])
  const [elegido, setElegido] = useState(() => meses.at(-1)!.clave)
  const mes = meses.find(({ clave }) => clave === elegido) ?? meses.at(-1)!
  const anual = meses.reduce((suma, { total }) => suma + total, 0)

  return (
    <Card id={id} className="flex scroll-mt-96 flex-col gap-32 sm:p-32">
      <div className="flex flex-wrap items-start justify-between gap-16">
        <div>
          <h2 className="text-heading-sm">{t.titulo}</h2>
          <p className="mt-4 text-body-sm text-slate">{t.subtitulo}</p>
        </div>
        <div className="text-right">
          <p className="text-body-sm text-slate">{t.total}</p>
          <p className="font-display text-heading-sm font-bold tabular-nums">
            {formatoFrase(anual)}
          </p>
        </div>
      </div>
      <Grafica meses={meses} elegido={elegido} onElegir={setElegido} />
      <p className="-mt-16 text-caption text-ash">{t.simulado}</p>
      <DetalleMes key={mes.clave} mes={mes} />
    </Card>
  )
}
