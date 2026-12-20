import { textos } from '../src/content/es-CO'
import { abrirDemo, demo, enPantalla, s, seguir, sinDesborde, expect, test } from './apoyo'

const { asesor, admin } = textos

test('el asesor ve el expediente, pide un documento y lo retoma', async ({ page }) => {
  await page.goto('./#/asesor')
  const bandeja = page.getByRole('main')
  await expect(bandeja.getByRole('link')).toHaveCount(5)
  await bandeja.getByLabel(asesor.filtros.estado).selectOption(asesor.estados.estudio)
  await bandeja.getByRole('link', { name: /DISTRIBUIDORA LA MONTAÑA/ }).click()
  await sinDesborde(page, 'detalle del asesor')

  await page.getByRole('button', { name: asesor.acciones.documento, exact: true }).click()
  await page.getByRole('button', { name: asesor.acciones.documentoPedir, exact: true }).click()
  await page.getByRole('button', { name: asesor.acciones.retomar }).click()
  await enPantalla(page, s.documentos.titulo)
  await expect(page.getByText(s.documentos.pedidoPorAsesor)).toBeVisible()
})

test('sin identidad verificada el asesor tampoco ve la empresa', async ({ page }) => {
  await page.goto('./#/asesor/K-333333')
  await expect(page.getByRole('heading', { name: asesor.nitOculto('333') })).toBeVisible()
  await expect(page.locator('body')).not.toContainText(/AGROINSUMOS/)
})

test('en modo asistido la autorización la da el cliente', async ({ page }) => {
  await page.goto('./#/asesor')
  await page.getByRole('button', { name: asesor.iniciar }).click()
  await enPantalla(page, s.inicio.titulo)
  await expect(page.getByText(s.asistencia.franja(s.asistencia.empresaNueva))).toBeVisible()
  await page.getByText(s.inicio.empresa, { exact: true }).click()
  await seguir(page)
  await page.getByLabel(s.empresa.nit, { exact: true }).fill('900111111')
  await seguir(page)
  await page.getByLabel(s.necesidad.monto).fill('50000000')
  await page.getByText('30 días', { exact: true }).click()
  await seguir(page)
  await page.getByLabel(s.ventas.ventas).fill('1500000000')
  await page.getByLabel(s.ventas.cedula).fill('43000111')
  await page.getByText(s.ventas.si, { exact: true }).click()
  await seguir(page)
  await page.getByLabel(s.contacto.nombre).fill('Luisa Restrepo')
  await page.getByLabel(s.contacto.correo, { exact: true }).fill('luisa@empresa.example')
  await page.getByLabel(s.contacto.celular).fill('3005550101')
  await seguir(page)

  await enPantalla(page, s.autorizacion.asistidoTitulo)
  await expect(page.getByRole('checkbox')).toHaveCount(0)
  await page.getByRole('button', { name: s.autorizacion.asistidoEnviar }).click()
  const panel = await abrirDemo(page)
  await panel.getByRole('button', { name: demo.aceptar }).click()
  await expect(page).toHaveURL(/analisis$|resultado$/)
})

test('un cambio de tasas exige dos personas y llega al motor', async ({ page }) => {
  await page.goto('./#/admin')
  await page.getByRole('button', { name: admin.secciones.tasas }).click()
  await page.getByLabel(admin.tasas.vigenciaHasta).fill('2026-12-02')
  await page.getByLabel(admin.borrador.motivo).fill('Prueba de bloqueo')
  await page.getByRole('button', { name: admin.borrador.proponer }).click()

  const publicar = page.getByRole('button', { name: admin.borrador.publicar, exact: true })
  await expect(publicar).toHaveAccessibleDescription(admin.borrador.soloAprobador)
  await page.getByRole('button', { name: admin.impacto.correr }).click()
  await expect(page.getByText(admin.impacto.cambian)).toBeVisible()

  await page.getByText(admin.roles.aprobador, { exact: true }).click()
  await publicar.click()
  await expect(page.getByText(admin.usuraVencida)).toBeVisible()
  await page.reload()
  await expect(page.getByText(admin.usuraVencida)).toBeVisible()
})
