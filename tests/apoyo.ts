import { test as base, expect, type Locator, type Page } from '@playwright/test'
import { textos } from '../src/content/es-CO'

/** Con la fecha fija: después del 31 de diciembre de 2026 la usura precargada vence a propósito. */
export const test = base.extend({
  page: async ({ page }, usar) => {
    await page.clock.setFixedTime(new Date('2026-12-21T11:00:00-05:00'))
    await usar(page)
  },
})
export { expect }

export const { demo, solicitud: s, comun } = textos

export async function abrirDemo(page: Page) {
  await page.getByRole('button', { name: demo.abrir, exact: true }).click()
  return page.getByRole('complementary', { name: demo.titulo })
}
export const cerrarDemo = (page: Page) =>
  page
    .getByRole('complementary', { name: demo.titulo })
    .getByRole('button', { name: comun.cerrar })
    .click()

export async function elegirEscenario(page: Page, id: string) {
  const panel = await abrirDemo(page)
  await panel.getByRole('button', { name: demo.nombres[id]! }).click()
  await cerrarDemo(page)
}

/** Las casillas de React Aria esconden el input nativo: se marcan con un clic en su texto, como lo hace una persona. */
export async function marcar(page: Page, etiqueta: string) {
  await page.getByText(etiqueta, { exact: true }).click()
  await expect(page.getByRole('checkbox', { name: etiqueta })).toBeChecked()
}

/** Las listas son de React Aria: se abren y se elige la opción, como lo haría una persona. */
export async function elegir(
  page: Page,
  etiqueta: string,
  opcion: string | { index: number },
  zona: Page | Locator = page,
) {
  // El nombre del botón es «valor elegido + etiqueta»: se busca el que termina en la etiqueta.
  const fin = new RegExp(`${etiqueta.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)
  await zona.getByRole('button', { name: fin }).click()
  const opciones = page.getByRole('option')
  await (
    typeof opcion === 'string'
      ? opciones.filter({ hasText: opcion }).first()
      : opciones.nth(opcion.index)
  ).click()
}

export async function saltarA(page: Page, pantalla: keyof typeof demo.pantallas) {
  const panel = await abrirDemo(page)
  await elegir(page, demo.elegirPantalla, demo.pantallas[pantalla], panel)
  await page.waitForURL(/#\/solicitud\//)
  await cerrarDemo(page)
}

export const titulo = (page: Page) => page.getByRole('heading', { level: 1 })

/** Las pantallas entran con fundido: espera el título nuevo antes de seguir. */
export const enPantalla = (page: Page, nombre: string) =>
  expect(page.getByRole('heading', { level: 1, name: nombre })).toBeVisible({ timeout: 12_000 })

/** Nada se sale de la pantalla, salvo lo que vive dentro de una zona con desplazamiento propio. */
export const sinDesborde = (page: Page, donde: string) =>
  expect
    .poll(
      () =>
        page.evaluate(() => {
          const ancho = document.documentElement.clientWidth
          const salidos = [...document.querySelectorAll('header *, main *, footer *')].filter(
            (nodo) =>
              nodo.getBoundingClientRect().right > ancho + 1 &&
              !nodo.closest('[role="region"], .overflow-x-auto, .overflow-auto'),
          )
          return [
            ...salidos.map((nodo) => nodo.outerHTML.slice(0, 120)),
            ...(document.documentElement.scrollWidth > ancho ? ['documento'] : []),
          ]
        }),
      { message: `desborde horizontal en ${donde}` },
    )
    .toEqual([])

export const seguir = (page: Page, nombre: string = comun.continuar) =>
  page.getByRole('button', { name: nombre, exact: true }).click()
