import type { Alerta, Expediente } from '../estado/expediente'
import { fechaISO, sumarDiasHabiles } from '../lib/calendario'
import { digitoVerificacion } from '../lib/nit'
import type { Configuracion } from '../motor/configuracion'
import { decidir, type Consultado } from '../motor/decidir'
import { servicios } from '../services'
import type { Resultado } from '../services/tipos'

const exigir = <T>(respuesta: Resultado<T>) => {
  if (!respuesta.ok) throw new Error(respuesta.error.message)
  return respuesta.data
}

/**
 * Consulta las fuentes y corre el motor. Devuelve solo la decisión y las alertas
 * internas: lo encontrado no se guarda, porque la identidad aún no está verificada.
 */
export async function analizar(
  { respuestas, conFng }: Pick<Expediente, 'respuestas' | 'conFng'>,
  config: Configuracion,
  intentosPrevios: number,
): Promise<Pick<Expediente, 'decision' | 'alertas' | 'limiteContacto'>> {
  const { nit, cedula, ventasAnuales } = respuestas
  const [registro, centrales, listas, rut, facturacion] = await Promise.all([
    servicios.rues(nit, cedula).then(exigir),
    servicios.centrales(nit).then(exigir),
    servicios.listas(nit).then(exigir),
    servicios.dianRut(nit).then(exigir),
    servicios.facturacion(nit, ventasAnuales).then(exigir),
  ])

  const consultado: Consultado = {
    registro: registro && {
      activa: registro.activa,
      ultimoAnoRenovado: registro.ultimoAnoRenovado,
      fechaMatricula: registro.fechaMatricula,
      cedulaCoincide: registro.cedulaCoincide,
      diasDesdeCambio: registro.cambioReciente?.haceDias ?? null,
      limiteFacultades: registro.limiteFacultades,
      sector: registro.sector,
    },
    coincidenciasListas: listas.coincidencias.length,
    calificacion: centrales.calificacion,
    morasActivas: centrales.moras_activas,
    moras12Meses: centrales.moras_12_meses,
    cuotasReportadas: centrales.cuotas_mensuales,
    mesesFacturacion: facturacion.meses_con_facturacion,
  }

  const ahora = new Date()
  const decision = decidir(
    {
      nit,
      digito: digitoVerificacion(nit),
      montoPedido: respuestas.montoPedido,
      plazo: respuestas.plazo,
      ventasAnuales,
      cuotasActuales: respuestas.cuotasActuales,
      conFng,
      garantiaReal: false,
      intentosPrevios,
    },
    consultado,
    config,
    fechaISO(ahora),
  )

  const alertas: Alerta[] = []
  if (registro?.cambioReciente) {
    const { tipo, haceDias } = registro.cambioReciente
    alertas.push({ tipo: 'cambio_registro', cambio: tipo, dias: haceDias })
  }
  if (rut.estado !== 'ACTIVO') alertas.push({ tipo: 'rut_inactivo' })
  if (facturacion.facturado_12_meses < ventasAnuales * 0.7)
    alertas.push({ tipo: 'ventas_sin_soporte' })
  if (facturacion.concentracion_top3_clientes > 0.6) {
    alertas.push({
      tipo: 'clientes_concentrados',
      porcentaje: Math.round(facturacion.concentracion_top3_clientes * 100),
    })
  }
  if (respuestas.esRepresentante === false) alertas.push({ tipo: 'solicita_otra_persona' })

  const necesitaPersona = decision.salida === 'asesor' || decision.salida === 'no_validado'
  return {
    decision,
    alertas,
    limiteContacto: necesitaPersona ? sumarDiasHabiles(ahora, 1).toISOString() : null,
  }
}
