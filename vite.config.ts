import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

// Debe coincidir con el nombre del repositorio en GitHub.
const base = '/kuota-prototipo/'

/**
 * Para que el primer pantallazo no espere: el CSS (8 KB comprimido) va dentro del HTML
 * y la letra de los títulos se pide de una vez.
 */
const primeraVista = (): Plugin => ({
  name: 'primera-vista',
  enforce: 'post',
  generateBundle(_opciones, archivos) {
    const html = archivos['index.html']
    if (html?.type !== 'asset') return
    const letra = Object.keys(archivos).find((ruta) => /plus-jakarta.*-700-.*woff2$/.test(ruta))
    const pedido = `<link rel="preload" href="${base}${letra}" as="font" type="font/woff2" crossorigin />`
    html.source = String(html.source)
      .replace('</title>', `</title>${letra ? pedido : ''}`)
      .replace(
        /<link rel="stylesheet"[^>]*href="[^"]*\/(assets\/[^"]+\.css)"[^>]*>/g,
        (enlace, ruta: string) => {
          const css = archivos[ruta]
          if (css?.type !== 'asset') return enlace
          delete archivos[ruta]
          return `<style>${String(css.source)}</style>`
        },
      )
  },
})

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), primeraVista()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: 'src/test/setup.ts',
  },
})
