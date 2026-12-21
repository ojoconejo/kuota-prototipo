import type { ReactNode } from 'react'
import { textos } from '../content/es-CO'
import { useConfiguracion, useEdicion } from '../estado/configuracion'
import { formatoPorcentaje } from '../lib/dinero'
import { techoTasa, type Configuracion, type Sector } from '../motor/configuracion'
import { Alert } from '../ui/Alert'
import { Card } from '../ui/Card'
import { DateField } from '../ui/DateField'
import { NumberField, type Formato } from '../ui/NumberField'

const t = textos.admin

/** Lo que se edita aquí va a la copia de trabajo; el motor no cambia hasta publicar. */
function useEditar() {
  const config = useEdicion()
  const editar = useConfiguracion((estado) => estado.editar)
  return { config, editar }
}

export function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-24 sm:p-32">
      <h2 className="text-subheading">{titulo}</h2>
      {children}
    </Card>
  )
}

const rejilla = 'grid items-start gap-24 sm:grid-cols-2 lg:grid-cols-3'

export function Tasas() {
  const { config, editar } = useEditar()
  const { tasas } = config
  const cambiar = (cambio: Partial<Configuracion['tasas']>) =>
    editar({ ...config, tasas: { ...tasas, ...cambio } })
  const techo = techoTasa(tasas)
  const numero = (clave: 'usura' | 'ibc' | 'margen' | 'piso') => (
    <NumberField
      key={clave}
      label={t.tasas[clave]}
      formato="porcentaje"
      value={tasas[clave]}
      onChange={(valor) => cambiar({ [clave]: valor })}
    />
  )
  return (
    <div className="flex flex-col gap-24">
      <Grupo titulo={t.gruposTasas.usura}>
        <div className={rejilla}>
          {numero('usura')}
          {(['vigenciaDesde', 'vigenciaHasta'] as const).map((clave) => (
            <DateField
              key={clave}
              label={t.tasas[clave]}
              value={tasas[clave]}
              onChange={(iso) => cambiar({ [clave]: iso })}
            />
          ))}
        </div>
      </Grupo>
      <Grupo titulo={t.gruposTasas.otras}>
        <div className={rejilla}>{(['ibc', 'margen', 'piso'] as const).map(numero)}</div>
      </Grupo>
      {Number.isFinite(techo) && <Alert title={t.tasas.techo(formatoPorcentaje(techo))} />}
    </div>
  )
}

type Regla = Exclude<keyof Configuracion['reglas'], 'margenes'>

const GRUPOS: Record<keyof typeof t.gruposReglas, [Regla, Formato][]> = {
  montos: [
    ['montoMin', 'pesos'],
    ['montoMax', 'pesos'],
    ['umbralAsesor', 'pesos'],
  ],
  capacidad: [
    ['coberturaMin', 'decimal'],
    ['coberturaMinFng', 'decimal'],
    ['coberturaExclusion', 'decimal'],
    ['cuotaSobreIngresosMax', 'porcentaje'],
  ],
  registro: [
    ['mesesMatriculaMin', 'entero'],
    ['diasCambioReciente', 'entero'],
    ['intentosMax', 'entero'],
    ['mesesParaVolver', 'entero'],
  ],
  costos: [
    ['comisionFng', 'porcentaje'],
    ['seguroMensual', 'porcentaje'],
  ],
}

export function Reglas() {
  const { config, editar } = useEditar()
  const { reglas } = config
  const cambiar = (cambio: Partial<Configuracion['reglas']>) =>
    editar({ ...config, reglas: { ...reglas, ...cambio } })
  return (
    <div className="flex flex-col gap-24">
      {(Object.keys(GRUPOS) as (keyof typeof GRUPOS)[]).map((grupo) => (
        <Grupo key={grupo} titulo={t.gruposReglas[grupo]}>
          <div className={rejilla}>
            {GRUPOS[grupo].map(([clave, formato]) => (
              <NumberField
                key={clave}
                label={t.reglas[clave]}
                formato={formato}
                value={reglas[clave]}
                onChange={(valor) => cambiar({ [clave]: valor })}
              />
            ))}
          </div>
        </Grupo>
      ))}
      <Grupo titulo={t.reglas.margenes}>
        <div className="grid items-start gap-24 sm:grid-cols-3 lg:grid-cols-5">
          {(Object.keys(t.reglas.sectores) as Sector[]).map((sector) => (
            <NumberField
              key={sector}
              label={t.reglas.sectores[sector]}
              formato="porcentaje"
              value={reglas.margenes[sector]}
              onChange={(valor) => cambiar({ margenes: { ...reglas.margenes, [sector]: valor } })}
            />
          ))}
        </div>
      </Grupo>
    </div>
  )
}
