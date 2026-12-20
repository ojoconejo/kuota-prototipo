# Decisiones

Lo que las pautas no definían, o lo que hubo que cambiar, con su motivo.

## Supuestos del producto

Son supuestos de diseño, no política de riesgo validada. Se editan en el administrador.

| Supuesto | Valor por defecto |
| --- | --- |
| Monto mínimo y máximo | $10 millones a $1.000 millones |
| Umbral del asesor | Más de $300 millones, perfil “En construcción” o garantía real |
| Plazos | 3 a 36 meses |
| Tasa máxima | Usura de diciembre de 2026 (29,27 % E.A.) menos 0,5 puntos |
| Tasa mínima | 17 % E.A. |
| Cuota máxima | 40 % de los ingresos mensuales y cobertura de deuda de 1,3 o más |
| Respuesta del asesor | Antes de 1 día hábil |
| Desembolso | Hasta 24 horas hábiles desde la firma |

## Base técnica

- **Logo provisional.** Solo el nombre en la fuente de títulos, sin imitar el ícono. Cuando lleguen los archivos oficiales van en `public/brand/` y se cambia `src/ui/Logo.tsx`.
- **Unidad de espacio de 1 px.** Los tokens dicen `--spacing-24: 24px`, pero en Tailwind `p-24` serían 96 px y `p-8` chocaría con el token. Con `--spacing: 1px`, el número de la clase siempre son píxeles.
- **Valores de fábrica de Tailwind borrados.** Un color, tamaño de texto, radio o sombra fuera del sistema no genera ninguna clase.
- **Fuentes dentro del proyecto** y no desde Google Fonts: funciona sin internet y no llama a terceros.
- **React Router 7, jsdom 27 y TypeScript 6.** Las versiones siguientes piden un Node más nuevo o aún no son compatibles con el linter.
- **Textos protegidos por el linter.** Escribir texto visible dentro de un componente da error.
