import { pantallas, type Ruta } from '../src/solicitud/pantallas'
import { elegirEscenario, enPantalla, s, saltarA, sinDesborde, titulo, expect, test } from './apoyo'

const titulos: Record<Ruta, string> = {
  inicio: s.inicio.titulo,
  empresa: s.empresa.titulo,
  necesidad: s.necesidad.titulo,
  ventas: s.ventas.titulo,
  contacto: s.contacto.titulo,
  autorizacion: s.autorizacion.titulo,
  analisis: s.analisis.titulo,
  resultado: s.resultado.preaprobado.titulo,
  identidad: s.identidad.titulo,
  facultades: s.facultades.titulo,
  datos: s.datos.titulo,
  documentos: s.documentos.titulo,
  estado: s.estado.titulo,
  oferta: s.oferta.titulo,
  firma: s.firma.titulo,
  cuenta: s.cuenta.titulo,
  desembolso: s.desembolso.titulo,
}

test('toda ruta carga, sobrevive a una recarga y no se desborda', async ({ page }) => {
  const errores: string[] = []
  page.on('pageerror', (error) => errores.push(error.message))
  page.on('console', (mensaje) => mensaje.type() === 'error' && errores.push(mensaje.text()))

  for (const ruta of [
    '/',
    '/solicitud/inicio',
    '/asesor',
    '/admin',
    '/componentes',
    '/no-existe',
  ]) {
    await page.goto(`./#${ruta}`)
    const respuesta = await page.reload()
    expect(respuesta?.ok(), ruta).toBe(true)
    await expect(titulo(page), ruta).toBeVisible()
    await sinDesborde(page, ruta)
  }
  expect(errores).toEqual([])
})

test('las 17 pantallas se ven con el salto de la demo, sin desbordes', async ({ page }) => {
  test.slow()
  await page.goto('./#/solicitud/inicio')
  // El único caso que pasa por las 17: necesita el acta.
  await elegirEscenario(page, 'facultades')
  for (const { ruta } of pantallas) {
    await saltarA(page, ruta)
    await expect(page).toHaveURL(new RegExp(`/solicitud/${ruta}$`))
    // El título propio y no solo la URL: una redirección tardía también es un fallo.
    await enPantalla(page, titulos[ruta])
    await expect(page).toHaveURL(new RegExp(`/solicitud/${ruta}$`))
    await sinDesborde(page, ruta)
  }
})

test('sin datos previos, una pantalla avanzada lleva al comienzo', async ({ page }) => {
  await page.goto('./#/solicitud/oferta')
  await expect(page).toHaveURL(/solicitud\/inicio$/)
  await enPantalla(page, s.inicio.titulo)
})
