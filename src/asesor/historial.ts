import { origenDe, type Expediente } from '../estado/expediente'
import { azar } from '../lib/azar'
import { desdeISO, fechaISO } from '../lib/calendario'
import { configuracionInicial, type Canal } from '../motor/configuracion'

/**
 * Historial de desembolsos de la bandeja del asesor. Es simulado y estable: la misma semilla
 * da las mismas cifras en cada visita. Los desembolsos reales de la sesión se suman al mes.
 */

export interface Desembolso {
  id: string
  cliente: string
  ciudad: string
  perfilId: string
  monto: number
  plazo: number
  tasaEA: number
  origen: Canal
  /** YYYY-MM-DD */
  fecha: string
}

export interface Mes {
  /** YYYY-MM */
  clave: string
  nombre: string
  corto: string
  desembolsos: Desembolso[]
  total: number
}

// Empresas ficticias: ninguna existe.
const CLIENTES: [string, string][] = [
  ['Ferretería El Tornillo Feliz S.A.S.', 'Pereira'],
  ['Panadería Trigo de Oro S.A.S.', 'Bogotá'],
  ['Confecciones Aguja Fina S.A.S.', 'Medellín'],
  ['Lácteos La Pradera S.A.S.', 'Ubaté'],
  ['Transportes Cordillera S.A.S.', 'Manizales'],
  ['Café Alto de la Cruz S.A.S.', 'Armenia'],
  ['Muebles Roble Andino S.A.S.', 'Bucaramanga'],
  ['Distribuciones Caribe Sol S.A.S.', 'Barranquilla'],
  ['Agroinsumos El Surco S.A.S.', 'Ibagué'],
  ['Clínica Veterinaria Huellitas S.A.S.', 'Cali'],
  ['Tostadora Montebello S.A.S.', 'Popayán'],
  ['Empaques Verdes del Valle S.A.S.', 'Palmira'],
  ['Litografía Punto y Coma S.A.S.', 'Bogotá'],
  ['Metalúrgica San Isidro S.A.S.', 'Itagüí'],
  ['Aguacates La Esperanza S.A.S.', 'Sonsón'],
  ['Restaurante Fogón de Leña S.A.S.', 'Villavicencio'],
  ['Cerámicas El Alfarero S.A.S.', 'Ráquira'],
  ['Droguería Salud Total del Norte S.A.S.', 'Cúcuta'],
  ['Calzado Paso Firme S.A.S.', 'Bucaramanga'],
  ['Pinturas Arcoíris S.A.S.', 'Envigado'],
  ['Frutas del Trópico S.A.S.', 'Santa Marta'],
  ['Talleres Unidos del Sur S.A.S.', 'Pasto'],
  ['Floricultura Sabana Linda S.A.S.', 'Chía'],
  ['Software Montaña Azul S.A.S.', 'Medellín'],
  ['Constructora Piedra Angular S.A.S.', 'Neiva'],
  ['Textiles Hilo de Plata S.A.S.', 'Bello'],
  ['Mercados La Canasta S.A.S.', 'Tunja'],
  ['Piscícola Aguas Claras S.A.S.', 'Garzón'],
  ['Eléctricos Chispa S.A.S.', 'Cartagena'],
  ['Cacao Río Magdalena S.A.S.', 'Barrancabermeja'],
  ['Plásticos Andinos S.A.S.', 'Sabaneta'],
  ['Hotel Mirador del Cañón S.A.S.', 'San Gil'],
  ['Repuestos La Rueda S.A.S.', 'Montería'],
  ['Arepas Doña Rosa S.A.S.', 'Rionegro'],
  ['Papelería Cuaderno Abierto S.A.S.', 'Valledupar'],
  ['Laboratorio Dental Sonrisas S.A.S.', 'Cali'],
]

const PLAZOS = [12, 18, 24, 24, 36]
const MILLON = 1_000_000

const formatoMes = (opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', ...opciones })
const largo = formatoMes({ month: 'long', year: 'numeric' })
const corto = formatoMes({ month: 'short' })

/** Los 12 meses que terminan en el de `hoy`, del más viejo al más nuevo. */
function claves(hoy: Date) {
  const [anio, mes] = fechaISO(hoy).split('-').map(Number) as [number, number]
  return Array.from({ length: 12 }, (_, i) => {
    const fecha = new Date(Date.UTC(anio, mes - 1 - (11 - i), 1))
    return `${fecha.getUTCFullYear()}-${String(fecha.getUTCMonth() + 1).padStart(2, '0')}`
  })
}

function simulados(clave: string, indice: number, diaMax: number): Desembolso[] {
  // El negocio crece: más desembolsos hacia los meses recientes.
  const cantidad = 5 + Math.floor(azar(`${clave}-n`) * 5) + Math.floor(indice / 3)
  const usados = new Set<number>()
  return Array.from({ length: cantidad }, (_, i) => {
    const semilla = `${clave}-${i}`
    let cliente = Math.floor(azar(`${semilla}-c`) * CLIENTES.length)
    while (usados.has(cliente)) cliente = (cliente + 1) % CLIENTES.length
    usados.add(cliente)
    const [nombre, ciudad] = CLIENTES[cliente]!
    const r = azar(`${semilla}-p`)
    const perfil = configuracionInicial.perfiles[r < 0.45 ? 0 : r < 0.85 ? 1 : 2]!
    // Muchos créditos pequeños y unos pocos grandes, en múltiplos de $5 millones.
    const monto = Math.round((20 + azar(`${semilla}-m`) ** 2 * 420) / 5) * 5 * MILLON
    const tasa = perfil.tasaMin + azar(`${semilla}-t`) * (perfil.tasaMax - perfil.tasaMin)
    const conAsesor =
      monto > 300 * MILLON || perfil.id === 'construccion' || azar(`${semilla}-o`) < 0.2
    const dia = 1 + Math.floor(azar(`${semilla}-d`) * diaMax)
    return {
      id: `D-${clave.replace('-', '')}-${String(i + 1).padStart(2, '0')}`,
      cliente: nombre,
      ciudad,
      perfilId: perfil.id,
      monto,
      plazo: PLAZOS[Math.floor(azar(`${semilla}-z`) * PLAZOS.length)]!,
      tasaEA: Math.round(tasa * 10_000) / 10_000,
      origen: conAsesor ? 'asistido' : 'autogestion',
      fecha: `${clave}-${String(dia).padStart(2, '0')}`,
    }
  })
}

/** Desembolsos que ocurrieron en esta sesión (por ejemplo, el escenario Preaprobado completo). */
function deLaSesion(expedientes: Expediente[]): Desembolso[] {
  return expedientes.flatMap((e) =>
    e.desembolso && e.oferta && e.decision
      ? [
          {
            id: e.id,
            cliente: e.empresa?.razonSocial ?? e.id,
            ciudad: e.empresa?.municipio ?? '',
            perfilId: e.decision.perfilId ?? '',
            monto: e.oferta.monto,
            plazo: e.oferta.plazo,
            tasaEA: e.decision.tasaEA,
            origen: origenDe(e),
            fecha: fechaISO(new Date(e.desembolso.fecha)),
          },
        ]
      : [],
  )
}

export function historial(hoy: Date, expedientes: Expediente[]): Mes[] {
  const reales = deLaSesion(expedientes)
  const hoyISO = fechaISO(hoy)
  return claves(hoy).map((clave, indice) => {
    const esActual = hoyISO.startsWith(clave)
    const diaMax = esActual ? Number(hoyISO.slice(8)) : 28
    const desembolsos = [
      ...simulados(clave, indice, diaMax),
      ...reales.filter(({ fecha }) => fecha.startsWith(clave)),
    ].sort((a, b) => b.fecha.localeCompare(a.fecha))
    const fecha = desdeISO(`${clave}-15`)
    return {
      clave,
      nombre: largo.format(fecha),
      corto: corto.format(fecha).replace('.', ''),
      desembolsos,
      total: desembolsos.reduce((suma, { monto }) => suma + monto, 0),
    }
  })
}
