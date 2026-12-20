import { expect, test } from '@playwright/test'
import { textos } from '../src/content/es-CO'
import { pantallas } from '../src/solicitud/pantallas'

const rutas = [
  '/',
  '/componentes',
  '/asesor',
  '/admin',
  '/no-existe',
  ...pantallas.map(({ ruta }) => `/solicitud/${ruta}`),
]

test('todas las rutas cargan, sobreviven a una recarga y no se desbordan', async ({ page }) => {
  const errores: string[] = []
  page.on('pageerror', (error) => errores.push(error.message))
  page.on('console', (mensaje) => mensaje.type() === 'error' && errores.push(mensaje.text()))

  for (const ruta of rutas) {
    await page.goto(`./#${ruta}`)
    const respuesta = await page.reload()
    expect(respuesta?.ok(), ruta).toBe(true)
    await expect(page.getByRole('heading', { level: 1 }), ruta).toBeVisible()
    const desborde = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(desborde, `desborde horizontal en ${ruta}`).toBe(0)
  }
  expect(errores).toEqual([])
})

test('se recorre la solicitud completa con el teclado', async ({ page }) => {
  await page.goto('./#/solicitud/inicio')
  for (const { ruta } of pantallas) {
    const titulo = page.getByRole('heading', { level: 1, name: textos.solicitud[ruta] })
    await expect(titulo).toBeFocused()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(textos.inicio.titulo)
})
