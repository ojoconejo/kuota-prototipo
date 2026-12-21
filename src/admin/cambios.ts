import { textos } from '../content/es-CO'
import { formatoPorcentaje } from '../lib/dinero'
import {
  techoTasa,
  type Configuracion,
  type PerfilPrestamo,
  type Sector,
} from '../motor/configuracion'

const t = textos.admin

export interface Cambio {
  campo: string
  antes: string
  despues: string
}

const PORCENTAJES = new Set([
  ...['endeudamientoMax', 'topeVentas', 'tasaMin', 'tasaMax', 'usura', 'ibc', 'margen', 'piso'],
  ...['cuotaSobreIngresosMax', 'comisionFng', 'seguroMensual'],
])
const numero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 })

/** Valor de un campo como se lee en la tabla de cambios. */
function mostrar(clave: string, valor: unknown): string {
  if (valor === null || valor === undefined) return t.noAplica
  if (typeof valor === 'boolean') return valor ? t.si : t.no
  if (clave === 'canal') return t.perfil.canales[valor as keyof typeof t.perfil.canales]
  if (typeof valor !== 'number') return String(valor)
  return PORCENTAJES.has(clave) ? formatoPorcentaje(valor) : numero.format(valor)
}

const sinUnidad = (etiqueta: string) => etiqueta.replace(/ \([^)]*\)$/, '')

function comparar<T extends object>(
  antes: T,
  despues: T,
  etiquetas: Partial<Record<keyof T, string>>,
  prefijo = '',
): Cambio[] {
  return (Object.keys(etiquetas) as (keyof T & string)[])
    .filter((clave) => antes[clave] !== despues[clave])
    .map((clave) => ({
      campo: prefijo + sinUnidad(etiquetas[clave]!),
      antes: mostrar(clave, antes[clave]),
      despues: mostrar(clave, despues[clave]),
    }))
}

/** Qué cambió entre dos configuraciones, campo por campo. */
export function cambiosEntre(antes: Configuracion, despues: Configuracion): Cambio[] {
  const perfiles = despues.perfiles.flatMap((perfil) => {
    const previo = antes.perfiles.find(({ id }) => id === perfil.id)
    if (!previo) {
      return [{ campo: t.borrador.agregado, antes: t.borrador.nada, despues: perfil.nombre }]
    }
    return comparar(previo, perfil, t.perfil.campos, `${previo.nombre}: `)
  })
  const eliminados = antes.perfiles
    .filter(({ id }) => !despues.perfiles.some((perfil) => perfil.id === id))
    .map(({ nombre }) => ({
      campo: t.borrador.eliminado,
      antes: nombre,
      despues: t.borrador.yaNoEsta,
    }))
  // El motor toma el primer perfil que se cumpla: el orden también es un cambio.
  const comunes = (de: Configuracion, en: Configuracion) =>
    de.perfiles.filter(({ id }) => en.perfiles.some((perfil) => perfil.id === id))
  const ordenAntes = comunes(antes, despues).map(({ nombre }) => nombre)
  const ordenDespues = comunes(despues, antes).map(({ nombre }) => nombre)
  const orden = comunes(antes, despues).some(({ id }, i) => comunes(despues, antes)[i]?.id !== id)
    ? [{ campo: t.borrador.orden, antes: ordenAntes.join(', '), despues: ordenDespues.join(', ') }]
    : []
  const { margenes: _texto, sectores, ...reglas } = t.reglas
  return [
    ...perfiles,
    ...eliminados,
    ...orden,
    ...comparar(antes.tasas, despues.tasas, {
      usura: t.tasas.usura,
      vigenciaDesde: t.tasas.vigenciaDesde,
      vigenciaHasta: t.tasas.vigenciaHasta,
      ibc: t.tasas.ibc,
      margen: t.tasas.margen,
      piso: t.tasas.piso,
    }),
    ...comparar(antes.reglas, despues.reglas, reglas),
    ...(Object.keys(sectores) as Sector[])
      .filter((sector) => antes.reglas.margenes[sector] !== despues.reglas.margenes[sector])
      .map((sector) => ({
        campo: `${sinUnidad(t.reglas.margenes)}: ${sectores[sector]}`,
        antes: formatoPorcentaje(antes.reglas.margenes[sector]),
        despues: formatoPorcentaje(despues.reglas.margenes[sector]),
      })),
  ]
}

const tieneVacios = (valor: unknown): boolean =>
  typeof valor === 'number'
    ? !Number.isFinite(valor) || valor < 0
    : typeof valor === 'object' && valor !== null && Object.values(valor).some(tieneVacios)

const problemasPerfil = (perfil: PerfilPrestamo) => [
  perfil.plazoMin > perfil.plazoMax && t.errores.plazos(perfil.nombre),
  perfil.tasaMin > perfil.tasaMax && t.errores.tasas(perfil.nombre),
]

/** Lo que impide proponer una configuración. */
export function problemasDe(config: Configuracion): string[] {
  const { perfiles, tasas, reglas } = config
  if (tieneVacios(config) || !tasas.vigenciaDesde || !tasas.vigenciaHasta) return [t.errores.vacio]
  const techo = techoTasa(tasas)
  return [
    perfiles.some(({ nombre }) => !nombre.trim()) && t.errores.nombre,
    !perfiles.some(({ activo }) => activo) && t.errores.activos,
    ...perfiles.filter(({ activo }) => activo).flatMap(problemasPerfil),
    tasas.piso > techo && t.errores.techoPiso,
    tasas.vigenciaDesde > tasas.vigenciaHasta && t.errores.vigencia,
    reglas.montoMin > reglas.montoMax && t.errores.montos,
  ].filter((problema) => problema !== false)
}
