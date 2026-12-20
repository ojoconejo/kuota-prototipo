import { defineConfig } from '@playwright/test'

const url = 'http://localhost:4173/kuota-prototipo/'

export default defineConfig({
  testDir: 'tests',
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  // Usa el Chrome instalado: no hay que descargar navegadores.
  use: { baseURL: url, channel: 'chrome' },
  projects: [
    { name: 'movil', use: { viewport: { width: 375, height: 812 }, hasTouch: true } },
    { name: 'escritorio', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url,
    reuseExistingServer: false,
  },
})
