# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado actual

Todavía no hay código: solo `Kuota pautas para construir el prototipo con Claude Code.md`, el encargo completo y fuente de verdad (el propio documento se llama a sí mismo `PAUTAS.md`). Lo de abajo describe la arquitectura **planeada**; actualiza este archivo cuando el código exista.

Faltan dos insumos que las pautas dan por presentes y que no se deben inventar: `design.md` (tokens de color, tipografía, radios) y la carpeta `brand/` (logos).

Qué sección de las pautas leer según la tarea: 3 stack y carpetas · 4 landing · 5 pantallas del flujo y sus textos · 6 asesor, modo demo y escenarios · 7 motor y administrador · 8 APIs y mocks · 9 seguridad, accesibilidad y criterios de aceptación · 10 fases.

## Comandos

Aún no hay `package.json`. El stack definido es Vite + React 18 + TypeScript estricto, Vitest + Testing Library y Playwright. Documenta aquí los comandos reales (desarrollo, build, lint, todas las pruebas, una sola prueba) al terminar la fase 1.

## Qué es

Prototipo navegable de Kuota, fintech ficticia de crédito para pymes colombianas: landing con simulador, flujo de solicitud de 17 pantallas, vista del asesor y administrador de perfiles. SPA estática sin backend, publicada en GitHub Pages con GitHub Actions desde un repositorio público.

## Forma de trabajo

- Se construye en las 7 fases de la sección 10. Al cerrar cada una: correr pruebas, revisar en el navegador a 375 px y 1440 px, resumir lo hecho y lo pendiente, y **esperar el visto bueno** antes de seguir.
- Lo que no esté definido se resuelve con la opción más simple que respete las pautas y se anota en `DECISIONES.md`.
- El repositorio es público: solo datos ficticios y nada de contexto ajeno al producto. Las pautas y `design.md` son documentos de trabajo locales y están en `.gitignore`.

## Arquitectura

El flujo del cliente, la vista del asesor y el administrador comparten un solo expediente y un solo motor:

- `src/motor/`: funciones puras. Recibe lo declarado más lo consultado y devuelve salida (8a a 8e), perfil, monto, tasa y códigos de razón (R01 a R10). Perfiles, tasas y umbrales llegan como configuración desde el administrador; nunca se escriben en el código del motor. El orden de evaluación de la sección 7 importa.
- `src/services/`: una interfaz por fuente, con adaptadores `real` y `mock`, que devuelve `{ ok: true, data }` o `{ ok: false, error: { code, message } }`. Solo RUES y DIVIPOLA (datos.gov.co) son reales.
- `VITE_DATA_MODE`: `hybrid` (por defecto) o `mock`. Si una API real falla o tarda más de 6 s, cae al mock y solo avisa en consola.
- Mocks en `public/mocks/<fuente>/<escenario>.json`, con latencia de 600 a 1.800 ms y deterministas: por escenario o, para otros NIT, por hash del NIT. Los NIT de los 7 escenarios nunca se consultan en el RUES real.
- `src/content/es-CO.ts`: todo el texto visible. Ningún componente lleva texto escrito dentro.
- `src/lib/`: dinero, NIT y dígito de verificación, festivos y días hábiles (hora de Bogotá).
- Persistencia: solicitud en `sessionStorage` (Zustand); configuración del administrador en `localStorage`; nada más.
- Rutas con `HashRouter`, porque GitHub Pages no reescribe rutas. El `base` de Vite debe coincidir con el nombre del repositorio.

## Reglas que cruzan varias pantallas

- **Silencio protector:** antes de verificar la identidad (pantalla 9) no se muestra ningún dato encontrado en fuentes: ni razón social, ni dirección, ni representante, ni deudas. La salida 8e nunca dice qué dato falló.
- La identificación del representante traída del RUES real se compara en memoria y se descarta: ni estado, ni pantalla, ni consola.
- Los códigos de verificación van al correo registrado en la Cámara, nunca al que escribió el solicitante. El desembolso solo va a una cuenta a nombre del NIT.
- Ninguna oferta supera la usura vigente menos el margen de seguridad. Con la usura vencida, el motor no emite ofertas; la precargada (29,27 % E.A.) vence el 31 de diciembre de 2026, así que las pruebas deben fijar la fecha.
- Las casillas de autorización y de términos nunca vienen marcadas; en modo asistido las acepta el cliente, no el asesor.
- Los textos entre comillas de las pautas son finales: se pueden acortar, pero no cambiar de sentido ni quitar avisos legales o de seguridad. Español de Colombia, tuteando.
- Diseño plano, sin sombras, solo con tokens de `design.md`. Nunca texto blanco sobre aguamarina o amarillo.

## Valores para pruebas

- Dígito de verificación: 890903938 → 8.
- Cuota de $14,2 millones, 24 meses, 24 % E.A. → unos $275 millones.
- Escenario Contraoferta: con perfil Estándar a 24 meses la tasa da 23,38 % y la capacidad, $182 millones.
- La sección 6 trae los 7 escenarios con su salida esperada; la 8, los festivos de 2026.

## Vacíos conocidos en las reglas del motor

Los perfiles de la sección 7 no cubren todos los casos. Hay que definirlos antes de programar el motor y anotarlos en `DECISIONES.md`:

- Cobertura entre 1,1 y 1,3: no se excluye, pero tampoco entra en ningún perfil.
- Calificación menor a 680 con 2 años o más e historial normal: sin perfil, aunque los mocks por hash generan calificaciones desde 640.
- Calificación de 780 o más sin cumplir el resto de Preferente (por ejemplo, 2 años de matrícula): Estándar llega solo hasta 779.
