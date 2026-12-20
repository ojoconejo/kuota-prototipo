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

- **Logo.** Los archivos oficiales están en `public/brand/`, con su forma y sus colores. Al `viewBox` de los SVG se le quitó el margen vacío para que el logo mida 32 px de alto sin espacio sobrante. Sobre la foto de la landing va la versión blanca; con la barra sólida, la de color.
- **Unidad de espacio de 1 px.** Los tokens dicen `--spacing-24: 24px`, pero en Tailwind `p-24` serían 96 px y `p-8` chocaría con el token. Con `--spacing: 1px`, el número de la clase siempre son píxeles.
- **Valores de fábrica de Tailwind borrados.** Un color, tamaño de texto, radio o sombra fuera del sistema no genera ninguna clase.
- **Fuentes dentro del proyecto** y no desde Google Fonts: funciona sin internet y no llama a terceros.
- **React Router 7, jsdom 27 y TypeScript 6.** Las versiones siguientes piden un Node más nuevo o aún no son compatibles con el linter.
- **Textos protegidos por el linter.** Escribir texto visible dentro de un componente da error.
- **El CSS va dentro del HTML** y la landing carga sin el resto de la aplicación. En móvil simulado bajó la carga principal de 3,0 a 2,4 segundos.

## Motor

Las reglas de los perfiles dejaban casos sin cubrir:

- **Cobertura entre 1,1 y la mínima:** “No por ahora”, con el código R04.
- **Calificación menor a 680 con historial:** perfil “En construcción”, con asesor.
- **Calificación de 780 o más sin cumplir el resto de Preferente:** Estándar, con su mejor tasa.
- **Garantía del FNG:** baja la cobertura mínima a 1,2.
- **Dos códigos propios:** R11, por perfil o garantía que exige asesor; R12, por usura vencida. Con la usura vencida el caso pasa a un asesor y no recibe oferta.
- **Contraoferta:** solo si el cupo es menor al 95 % de lo pedido, para que el redondeo a millones no la dispare.
- **Seguro de vida:** 0,04 % mensual. **Volver a intentar:** a los 3 meses. Ambos se editan en el administrador.
- **Tamaño de la empresa:** límites del Decreto 957 de 2019 por conocimiento general. Conviene confirmarlos.

## Datos y servicios

- **Los simulados van en `src/services/mocks/`** y no en `public/mocks/`: quedan dentro de la aplicación y la demo sigue sin internet.
- **El RUES se consulta en el análisis,** con la autorización dada, y no al escribir el NIT.
- **El RUES abierto no trae municipio.** En ese caso se elige de la lista DIVIPOLA.
- **El NIT acepta el dígito de verificación como décimo número,** porque mucha gente lo copia completo.

## Flujo y vistas internas

- **El estudio termina solo a los 10 segundos,** o cuando lo pide el panel de demo.
- **El asesor tampoco ve la razón social** hasta que se verifique la identidad.
- **Documento nuevo durante el estudio:** el estudio se detiene hasta recibirlo.
- **Ejemplos en la bandeja:** la vista del asesor crea 5 solicitudes ficticias a partir de los escenarios.
- **Un perfil nuevo nace inactivo:** no afecta decisiones hasta que alguien lo active y se publique.
- **Doble aprobación sin usuarios:** se separa por rol. Lo que propone un Aprobador no lo puede publicar un Aprobador.
- **Una usura menor no exige editar los perfiles:** el motor ya limita cada tasa al techo legal.
- **Los ajustes del panel de demo no se guardan:** al recargar vuelven a su valor inicial.
