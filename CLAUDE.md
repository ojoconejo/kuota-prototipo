# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Documentos de trabajo

`Kuota pautas para construir el prototipo con Claude Code.md` es el encargo completo y la fuente de verdad (se llama a sí mismo `PAUTAS.md`). `design.md` trae los tokens. Ambos son locales y no se suben. Lo que las pautas no definían está en `DECISIONES.md`.

Qué sección de las pautas leer según la tarea: 4 landing · 5 pantallas del flujo y sus textos · 6 asesor, modo demo y escenarios · 7 motor y administrador · 8 APIs y mocks · 9 seguridad, accesibilidad y criterios de aceptación.

El logo y los íconos están en `public/brand/`: `kuota.svg` para fondos claros y `kuota-blanco.svg` sobre la foto de la landing (`<Logo claro />`). No se redibujan ni se cambian sus colores; a los SVG solo se les recortó el margen del `viewBox`.

## Comandos

```bash
npm run dev
npm run lint
npm run build                                  # tsc + vite build
npm test                                       # Vitest
npx vitest run src/motor/motor.test.ts         # un archivo
npx vitest run -t "usura vencida"              # una prueba
npm run test:e2e                               # Playwright: compila y usa Google Chrome
npx playwright test solicitud --project=movil  # un recorrido, un tamaño
npx prettier --write src tests
```

## Qué es

Prototipo navegable de Kuota, fintech ficticia de crédito para pymes colombianas: landing con simulador, flujo de solicitud de 17 pantallas, vista del asesor y administrador de perfiles. SPA estática sin backend, publicada en GitHub Pages con GitHub Actions desde un repositorio público.

## Forma de trabajo

- Antes de cerrar un cambio: lint, pruebas y revisión en el navegador a 375 px y 1440 px.
- El push a `main` publica: GitHub Actions corre lint, pruebas y recorridos antes de subir a GitHub Pages.
- El repositorio es público: solo datos ficticios y nada de contexto ajeno al producto.

## Arquitectura

El flujo del cliente, la vista del asesor y el administrador comparten un solo expediente y un solo motor:

- `src/motor/`: funciones puras. Recibe lo declarado más lo consultado y devuelve salida (8a a 8e), perfil, monto, tasa y códigos de razón (R01 a R12). Perfiles, tasas y umbrales llegan como configuración desde el administrador; nunca se escriben en el código del motor. El orden de evaluación de la sección 7 importa.
- `src/services/`: una interfaz por fuente, con adaptadores `real` y `mock`, que devuelve `{ ok: true, data }` o `{ ok: false, error: { code, message } }`. Solo RUES y DIVIPOLA (datos.gov.co) son reales.
- `VITE_DATA_MODE`: `hybrid` (por defecto) o `mock`. Si una API real falla o tarda más de 6 s, cae al mock y solo avisa en consola.
- Mocks en `src/services/mocks/<fuente>/<escenario>.json`, empaquetados con la aplicación para que funcione sin internet. Deterministas: por escenario o, para otros NIT, por hash del NIT. Los NIT de los 7 escenarios nunca se consultan en el RUES real.
- `src/content/es-CO.ts`: todo el texto visible. El linter rechaza texto escrito dentro de un componente.
- `src/estado/expediente.ts`: todas las solicitudes; `actualId` es la del cliente. El asesor edita las demás por `id`. Si cambia una respuesta que afecta la decisión, se borra lo posterior al análisis.
- `src/solicitud/pantallas.ts`: orden y requisitos de las 17 pantallas. `rutaPermitida` decide a dónde se puede entrar; `Paso.tsx` es la estructura común.
- `src/demo/escenarios.ts`: `completarHasta` lleva un expediente hasta cualquier pantalla. Lo usan el panel de demo, la bandeja del asesor y las pruebas. Si una pantalla pide un dato nuevo, hay que completarlo ahí.
- `src/lib/`: dinero, NIT y dígito de verificación, festivos y días hábiles (hora de Bogotá).
- `src/estado/configuracion.ts`: versiones publicadas, borrador por aprobar y `edicion`, la copia de trabajo que llenan las secciones del administrador hasta proponerla.
- Persistencia: solicitud en `sessionStorage` (Zustand); configuración del administrador en `localStorage`; nada más.
- Rutas con `HashRouter`, porque GitHub Pages no reescribe rutas. El `base` de Vite debe coincidir con el nombre del repositorio.

## Reglas que cruzan varias pantallas

- **Silencio protector:** antes de verificar la identidad (pantalla 9) no se muestra ningún dato encontrado en fuentes: ni razón social, ni dirección, ni representante, ni deudas. La salida 8e nunca dice qué dato falló.
- La identificación del representante traída del RUES real se compara en memoria y se descarta: ni estado, ni pantalla, ni consola.
- Los códigos de verificación van al correo registrado en la Cámara, nunca al que escribió el solicitante. El desembolso solo va a una cuenta a nombre del NIT.
- Ninguna oferta supera la usura vigente menos el margen de seguridad. Con la usura vencida, el motor no emite ofertas; la precargada (29,27 % E.A.) vence el 31 de diciembre de 2026, así que las pruebas fijan la fecha (`tests/apoyo.ts`).
- Las casillas de autorización y de términos nunca vienen marcadas; en modo asistido las acepta el cliente, no el asesor.
- Los textos entre comillas de las pautas son finales: se pueden acortar, pero no cambiar de sentido ni quitar avisos legales o de seguridad. Español de Colombia, tuteando.
- En Tailwind la unidad de espacio es 1 px: `p-24` son 24 px. Un color, radio o tamaño fuera de los tokens no genera clase.
- Diseño plano, sin sombras, solo con tokens de `design.md`. Nunca texto blanco sobre aguamarina o amarillo.

## Valores para pruebas

- Dígito de verificación: 890903938 → 8.
- Cuota de $14,2 millones, 24 meses, 24 % E.A. → unos $275 millones.
- Escenario Contraoferta: con perfil Estándar a 24 meses la tasa da 23,38 % y la capacidad, $182 millones.
- La sección 6 trae los 7 escenarios con su salida esperada; la 8, los festivos de 2026.
