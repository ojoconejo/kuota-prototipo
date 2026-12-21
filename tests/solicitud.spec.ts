import type { FileChooser, Page } from '@playwright/test'
import { textos } from '../src/content/es-CO'
import {
  marcar,
  abrirDemo,
  comun,
  demo,
  elegir,
  elegirEscenario,
  enPantalla,
  s,
  seguir,
  expect,
  test,
} from './apoyo'

/** Ningún dato del registro del escenario Preaprobado. */
const sinDatosEncontrados = async (page: Page) =>
  expect(page.locator('body')).not.toContainText(/distribuidora|montaña|medell[ií]n|restrepo/i)

const foto = { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('foto') }
const pdf = { name: 'documento.pdf', mimeType: 'application/pdf', buffer: Buffer.from('pdf') }
/** Los botones de archivo abren el selector del sistema, como para una persona. */
const archivo = (page: Page, nombre: string) => ({
  setInputFiles: async (contenido: Parameters<FileChooser['setFiles']>[0]) => {
    const selector = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: nombre }).click()
    await (await selector).setFiles(contenido)
  },
})

test('una empresa preaprobada llega del simulador al desembolso', async ({ page }) => {
  test.slow()
  const { landing } = textos
  await page.goto('./')
  const simulador = page.locator('#simulador')
  await simulador.getByLabel(landing.simulador.monto).fill('120000000')
  await simulador.getByRole('button', { name: landing.simulador.boton }).click()

  await enPantalla(page, s.inicio.titulo)
  await page.getByText(s.inicio.empresa, { exact: true }).click()
  await seguir(page)

  await enPantalla(page, s.empresa.titulo)
  const nit = page.getByLabel(s.empresa.nit, { exact: true })
  await nit.fill('9001111119')
  await nit.blur()
  await expect(page.getByText(s.empresa.digitoErrado)).toBeVisible()
  await nit.fill('900111111')
  await expect(nit).toHaveValue('900.111.111')
  await expect(page.getByLabel(s.empresa.digito)).toHaveValue('0')
  await seguir(page)

  await enPantalla(page, s.necesidad.titulo)
  await expect(page.getByLabel(s.necesidad.monto)).toHaveValue('120.000.000')
  await page.getByText('60 días', { exact: true }).click()
  await seguir(page)

  await enPantalla(page, s.ventas.titulo)
  await page.getByLabel(s.ventas.ventas).fill('1500000000')
  const cedula = page.getByLabel(s.ventas.cedula)
  await cedula.fill('43000111')
  await cedula.blur()
  await expect(cedula).toHaveValue('•••• 0111')
  await page.getByText(s.ventas.si, { exact: true }).click()
  await seguir(page)

  await enPantalla(page, s.contacto.titulo)
  await page.getByLabel(s.contacto.nombre).fill('Luisa Restrepo')
  await page.getByLabel(s.contacto.correo, { exact: true }).fill('luisa@empresa.example')
  await page.getByLabel(s.contacto.celular).fill('300 555 0101')
  await seguir(page)

  await enPantalla(page, s.autorizacion.titulo)
  for (const casilla of await page.getByRole('checkbox').all())
    await expect(casilla).not.toBeChecked()
  await expect(page.getByRole('button', { name: s.autorizacion.boton })).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  await marcar(page, s.autorizacion.casillas.centrales)
  await marcar(page, s.autorizacion.casillas.datos)
  await seguir(page, s.autorizacion.boton)

  await enPantalla(page, s.analisis.titulo)
  await enPantalla(page, s.resultado.preaprobado.titulo)
  await expect(page.getByText('$120 millones').first()).toBeVisible()
  await expect(page.getByText(s.resultado.aviso)).toBeVisible()
  expect(await page.evaluate(() => sessionStorage.getItem('kuota-solicitud'))).not.toMatch(
    /MONTAÑA/,
  )
  await expect(page.getByText(/distribuidora/i)).toHaveCount(0)
  await seguir(page, s.resultado.preaprobado.boton)

  await enPantalla(page, s.identidad.titulo)
  await sinDatosEncontrados(page)
  await archivo(page, s.identidad.frente).setInputFiles(foto)
  await archivo(page, s.identidad.reverso).setInputFiles(foto)
  await archivo(page, s.identidad.pasos.selfie).setInputFiles(foto)
  const codigo = page.getByLabel(s.codigo.etiqueta)
  await codigo.fill('111111')
  await expect(page.getByText(s.codigo.errado(2))).toBeVisible()
  await codigo.fill('246810')
  await expect(page.getByText(s.identidad.verificadaTexto)).toBeVisible()
  await seguir(page)

  await enPantalla(page, s.datos.titulo)
  await expect(page.getByText('DISTRIBUIDORA LA MONTAÑA S.A.S.')).toBeVisible()
  await page.getByText(s.datos.unico, { exact: true }).click()
  await seguir(page)

  await enPantalla(page, s.documentos.titulo)
  await page.getByRole('button', { name: s.documentos.banco }).click()
  await archivo(page, s.documentos.lista.composicion_accionaria.nombre).setInputFiles(pdf)
  await expect(page.getByText(s.archivo.estados.revisado, { exact: true })).toHaveCount(2)
  await seguir(page)

  await enPantalla(page, s.estado.titulo)
  const panel = await abrirDemo(page)
  await panel.getByRole('button', { name: demo.avanzar }).click()
  await expect(panel.getByText(s.estado.mensajeCorreo)).toBeVisible()
  await panel.getByRole('button', { name: comun.cerrar }).click()
  await seguir(page, s.estado.ver)

  await enPantalla(page, s.oferta.titulo)
  await expect(page.getByRole('button', { name: s.oferta.diaPago })).toContainText('15')
  await seguir(page, s.oferta.aceptar)

  await enPantalla(page, s.firma.titulo)
  await expect(page.getByLabel(s.firma.terminos)).not.toBeChecked()
  await marcar(page, s.firma.terminos)
  await page.getByLabel(s.codigo.etiqueta).fill('246810')
  await seguir(page, s.firma.boton)

  await enPantalla(page, s.cuenta.titulo)
  const llenarCuenta = async (titular: string) => {
    await elegir(page, s.cuenta.banco, { index: 1 })
    await page.getByText(s.cuenta.corriente, { exact: true }).click()
    await page.getByLabel(s.cuenta.numero).fill('00123454821')
    await page.getByLabel(s.cuenta.titular).fill(titular)
    await page.getByRole('button', { name: s.cuenta.validarBanco }).click()
    await expect(page.getByText(s.archivo.estados.revisado, { exact: true })).toBeVisible()
    await seguir(page, s.cuenta.boton)
  }
  await llenarCuenta('800555444')
  await expect(page.getByText(s.cuenta.noCoincide)).toBeVisible()
  await page.getByRole('button', { name: s.cuenta.verificarCambio }).click()
  await page.getByLabel(s.codigo.etiqueta).fill('246810')
  await expect(page.getByText(s.cuenta.cambioListo)).toBeVisible()
  await llenarCuenta('900111111')

  await enPantalla(page, s.desembolso.titulo)
  await expect(page.getByText('•••• 4821')).toBeVisible()
  const descarga = page.waitForEvent('download')
  await page.getByRole('button', { name: s.desembolso.descargar }).click()
  expect((await descarga).suggestedFilename()).toBe(s.desembolso.archivo)
})

const { resultado: r } = s
for (const [id, esperado] of [
  ['contraoferta', r.contraoferta.titulo],
  ['asesor', r.asesor.titulo],
  ['no-por-ahora', r.noPorAhora.titulo],
  ['no-validado', r.noValidado.titulo],
  ['reciente', r.noPorAhora.titulo],
  ['facultades', r.preaprobado.titulo],
] as const) {
  test(`el escenario ${id} recorre el formulario hasta su salida`, async ({ page }) => {
    await page.goto('./#/solicitud/inicio')
    await elegirEscenario(page, id)
    for (const { titulo } of [s.inicio, s.empresa, s.necesidad, s.ventas, s.contacto]) {
      await enPantalla(page, titulo)
      await seguir(page)
    }
    await enPantalla(page, s.autorizacion.titulo)
    await marcar(page, s.autorizacion.casillas.centrales)
    await marcar(page, s.autorizacion.casillas.datos)
    await seguir(page, s.autorizacion.boton)
    await enPantalla(page, esperado)
  })
}
