import { escenarios, expedienteDe } from '../demo/escenarios'
import { textos } from '../content/es-CO'
import { azar } from '../lib/azar'
import { sumarMeses } from '../lib/calendario'
import { digitoVerificacion } from '../lib/nit'
import type { Configuracion, Sector } from '../motor/configuracion'
import { decidir, type Consultado, type Declarado, type Decision } from '../motor/decidir'
import { simularLatencia } from '../services/simulados'
import { analizar } from '../solicitud/analizar'

export interface Caso {
  nombre: string
  antes: Decision
  despues: Decision
}

const SINTETICAS = 50
const SECTORES: Sector[] = ['comercio', 'manufactura', 'servicios', 'construccion', 'agro']
const PLAZOS = [6, 12, 18, 24, 36]

/** Solicitud inventada a partir de una semilla fija: siempre las mismas 50. */
export function sintetica(
  numero: number,
  hoy: string,
): { declarado: Declarado; consultado: Consultado } {
  const entre = (campo: string, minimo: number, maximo: number) =>
    minimo + azar(`sintetica-${numero}-${campo}`) * (maximo - minimo)
  const entero = (campo: string, minimo: number, maximo: number) =>
    Math.floor(entre(campo, minimo, maximo + 1))
  const ventas = Math.round(10 ** entre('ventas', 8.3, 10)) // $200 a $10.000 millones
  const nit = String(800_000_000 + entero('nit', 0, 99_999_999))
  const enMora = entre('mora', 0, 1) < 0.1
  return {
    declarado: {
      nit,
      digito: digitoVerificacion(nit),
      montoPedido: Math.round((ventas * entre('monto', 0.03, 0.25)) / 1e6) * 1e6,
      plazo: PLAZOS[entero('plazo', 0, PLAZOS.length - 1)]!,
      ventasAnuales: ventas,
      cuotasActuales: Math.round((ventas / 12) * entre('cuotas', 0, 0.06)),
      conFng: false,
      garantiaReal: false,
      intentosPrevios: 0,
    },
    consultado: {
      registro: {
        activa: true,
        ultimoAnoRenovado: Number(hoy.slice(0, 4)),
        fechaMatricula: sumarMeses(hoy, -entero('edad', 6, 150)),
        cedulaCoincide: true,
        diasDesdeCambio: null,
        limiteFacultades: null,
        sector: SECTORES[entero('sector', 0, SECTORES.length - 1)]!,
      },
      coincidenciasListas: 0,
      calificacion: entero('calificacion', 600, 880),
      morasActivas: enMora ? 1 : 0,
      moras12Meses: enMora ? 1 : entero('moras', 0, 3) === 0 ? 1 : 0,
      cuotasReportadas: 0,
      mesesFacturacion: entero('facturacion', 6, 60),
    },
  }
}

/** Corre las 57 solicitudes con las dos configuraciones. */
export async function simularImpacto(
  antes: Configuracion,
  despues: Configuracion,
  hoy: string,
): Promise<Caso[]> {
  simularLatencia(false)
  try {
    const reales = await Promise.all(
      escenarios.map(async (datos) => {
        const expediente = expedienteDe(datos)
        const [a, b] = [
          await analizar(expediente, antes, 0),
          await analizar(expediente, despues, 0),
        ]
        return {
          nombre: textos.demo.nombres[datos.id] ?? datos.id,
          antes: a.decision!,
          despues: b.decision!,
        }
      }),
    )
    const inventadas = Array.from({ length: SINTETICAS }, (_, i) => {
      const { declarado, consultado } = sintetica(i + 1, hoy)
      return {
        nombre: textos.admin.impacto.sintetica(i + 1),
        antes: decidir(declarado, consultado, antes, hoy),
        despues: decidir(declarado, consultado, despues, hoy),
      }
    })
    return [...reales, ...inventadas]
  } finally {
    simularLatencia(true)
  }
}

export const cambiaron = {
  salida: ({ antes, despues }: Caso) => antes.salida !== despues.salida,
  perfil: ({ antes, despues }: Caso) => antes.perfilId !== despues.perfilId,
  monto: ({ antes, despues }: Caso) => antes.monto !== despues.monto,
  tasa: ({ antes, despues }: Caso) => Math.abs(antes.tasaEA - despues.tasaEA) > 1e-9,
}
