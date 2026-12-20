import type { Destino, Expediente } from '../estado/expediente'
import { VERSION_TEXTOS, expedienteNuevo } from '../estado/expediente'
import { configuracionVigente } from '../estado/configuracion'
import type { CicloCobro } from '../motor/calculo'
import { diaPagoSugerido } from '../motor/calculo'
import lista from '../services/mocks/escenarios.json'
import { servicios } from '../services'
import { simularLatencia, type DatosEscenario } from '../services/simulados'
import { analizar } from '../solicitud/analizar'
import { documentosRequeridos, pantallas, rutaPermitida, type Ruta } from '../solicitud/pantallas'

export const escenarios: readonly DatosEscenario[] = lista

/** Expediente con las respuestas del escenario y nada más hecho. */
export function expedienteDe(datos: DatosEscenario): Expediente {
  const base = expedienteNuevo()
  return {
    ...base,
    escenario: datos.id,
    respuestas: {
      ...base.respuestas,
      tipo: 'empresa',
      nit: datos.nit,
      montoPedido: datos.monto,
      plazo: datos.plazo,
      destino: datos.destino as Destino,
      cicloCobro: (datos.cicloCobro === 'contado'
        ? 'contado'
        : Number(datos.cicloCobro)) as CicloCobro,
      ventasAnuales: datos.ventas,
      cuotasActuales: datos.cuotas,
      cedula: datos.cedula,
      esRepresentante: true,
      nombre: datos.nombre,
      correo: datos.correo,
      celular: datos.celular,
    },
  }
}

/** Completa lo necesario para ver una pantalla. Si el caso no llega tan lejos, queda donde pueda. */
export async function completarHasta(expediente: Expediente, ruta: Ruta): Promise<Expediente> {
  const e = structuredClone(expediente)
  const fecha = new Date().toISOString()
  const destino = pantallas.findIndex((pantalla) => pantalla.ruta === ruta)
  const incluye = (hasta: Ruta) => destino >= pantallas.findIndex((p) => p.ruta === hasta)

  simularLatencia(false)
  try {
    if (incluye('analisis')) {
      const aceptada = { fecha, version: VERSION_TEXTOS }
      e.autorizaciones = {
        whatsapp: aceptada,
        ...e.autorizaciones,
        centrales: aceptada,
        datos: aceptada,
      }
    }
    if (incluye('resultado') && !e.decision) {
      Object.assign(e, await analizar(e, configuracionVigente(), 0))
      e.hitos = { ...e.hitos, recibida: fecha }
    }
    if (rutaPermitida(e, 'identidad') !== 'identidad') return e
    if (incluye('facultades') && !e.identidad.verificada) {
      e.identidad = { documento: true, selfie: true, intentosCodigo: 0, verificada: true }
      e.hitos.identidad = fecha
    }
    if (incluye('datos')) e.actaAportada = true
    if (incluye('documentos') && !e.empresa) {
      const registro = await servicios.rues(e.respuestas.nit, e.respuestas.cedula)
      if (registro.ok && registro.data) {
        const { razonSocial, matricula, fechaMatricula, ciiu, representante, municipio } =
          registro.data
        e.empresa = { razonSocial, matricula, fechaMatricula, ciiu, representante, municipio }
      }
    }
    if (incluye('documentos')) {
      e.socios ??= [{ nombre: e.respuestas.nombre, participacion: 100 }]
    }
    if (incluye('estado')) {
      for (const tipo of documentosRequeridos(e)) {
        e.documentos[tipo] = { estado: 'revisado', archivo: `${tipo}.pdf` }
      }
      e.hitos.documentos ??= fecha
      e.hitos.estudio ??= fecha
    }
    if (incluye('oferta')) e.hitos.decision ??= fecha
    if (incluye('firma') && e.decision) {
      e.oferta ??= {
        monto: e.decision.monto,
        plazo: e.decision.plazo,
        diaPago: diaPagoSugerido(e.respuestas.cicloCobro ?? 'contado'),
      }
    }
    if (incluye('cuenta')) {
      e.firmado = true
      e.hitos.firma ??= fecha
    }
    if (incluye('desembolso')) {
      e.cuenta ??= { banco: 'Banco de ejemplo', tipo: 'corriente', numero: '00123454821' }
    }
    return e
  } finally {
    simularLatencia(true)
  }
}
