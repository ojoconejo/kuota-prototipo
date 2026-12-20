import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { pantallas } from '../src/solicitud/pantallas'
import {
  abrirDemo,
  elegirEscenario,
  enPantalla,
  expect,
  s,
  saltarA,
  sinDesborde,
  test,
  titulo,
} from './apoyo'

async function revisar(page: Page, donde: string) {
  // Axe mediría el contraste a media transición.
  await page.waitForTimeout(500)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze()
  const faltas = violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.html).join(' | ')}`)
  expect.soft(faltas, donde).toEqual([])
}

test('las vistas sueltas cumplen WCAG 2.2 AA', async ({ page }) => {
  for (const ruta of ['/', '/asesor', '/asesor/K-222222', '/admin', '/no-existe']) {
    await page.goto(`./#${ruta}`)
    await expect(titulo(page)).toBeVisible()
    await page.waitForTimeout(500)
    await revisar(page, ruta)
  }
  await abrirDemo(page)
  await revisar(page, 'panel de demo')
  await sinDesborde(page, 'panel de demo')
})

test('las 17 pantallas cumplen WCAG 2.2 AA', async ({ page }) => {
  test.slow()
  await page.goto('./#/solicitud/inicio')
  await elegirEscenario(page, 'facultades')
  for (const { ruta } of pantallas) {
    await saltarA(page, ruta)
    await revisar(page, ruta)
  }
})

test('se llega al cupo usando solo el teclado', async ({ page }) => {
  test.slow()
  await page.goto('./#/solicitud/inicio')
  await enPantalla(page, s.inicio.titulo)
  const enfocado = page.locator(':focus')
  /** Avanza con Tab hasta un control, y falla si no se puede llegar. */
  const hasta = async (
    nombre: string | RegExp,
    rol: 'textbox' | 'button' | 'radio' | 'checkbox',
  ) => {
    const control = page.getByRole(rol, { name: nombre, exact: true })
    for (let i = 0; i < 40; i++) {
      if (await control.evaluateAll((nodos) => nodos.some((n) => n === document.activeElement))) {
        return
      }
      await page.keyboard.press('Tab')
    }
    throw new Error(`Con Tab no se llega a ${nombre}`)
  }
  const escribir = async (nombre: string, texto: string) => {
    await hasta(nombre, 'textbox')
    await page.keyboard.type(texto)
  }

  await page.keyboard.press('Tab')
  for (let i = 0; i < 20 && (await enfocado.getAttribute('type')) !== 'radio'; i++) {
    await page.keyboard.press('Tab')
  }
  await page.keyboard.press('Space')
  await page.keyboard.press('Enter')

  await enPantalla(page, s.empresa.titulo)
  // Al cambiar de pantalla, el foco está en el título nuevo.
  await expect(titulo(page)).toBeFocused()
  await escribir(s.empresa.nit, '900111111')
  await page.keyboard.press('Enter')

  await enPantalla(page, s.necesidad.titulo)
  await escribir(s.necesidad.monto, '')
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('120000000')
  await hasta('De contado', 'radio')
  await page.keyboard.press('Space')
  await page.keyboard.press('Enter')

  await enPantalla(page, s.ventas.titulo)
  await escribir(s.ventas.ventas, '1500000000')
  await escribir(s.ventas.cedula, '43000111')
  await hasta(s.ventas.si, 'radio')
  await page.keyboard.press('Space')
  await page.keyboard.press('Enter')

  await enPantalla(page, s.contacto.titulo)
  await escribir(s.contacto.nombre, 'Luisa Restrepo')
  await escribir(s.contacto.correo, 'luisa@empresa.example')
  await escribir(s.contacto.celular, '3005550101')
  await page.keyboard.press('Enter')

  await enPantalla(page, s.autorizacion.titulo)
  for (const casilla of [s.autorizacion.casillas.centrales, s.autorizacion.casillas.datos]) {
    await hasta(casilla, 'checkbox')
    await page.keyboard.press('Space')
  }
  await hasta(s.autorizacion.boton, 'button')
  await page.keyboard.press('Enter')
  await enPantalla(page, s.resultado.preaprobado.titulo)
})
