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

## Diseño de la landing

- **Degradados, grano y patrón de barras, sin sombras.** La primera versión era plana y se veía genérica. Ahora hay fondos en degradado de la marca (`fondo-amanecer`, `fondo-noche`, `fondo-cierre`), una textura de grano y un patrón con las barras del logo. Sigue sin haber sombras ni anillos de foco hechos con `box-shadow`, y el amarillo se usa poco.
- **Héroe alineado a la izquierda** con la foto a todo el ancho y la tarjeta del cupo montada sobre su borde inferior. Así se ven la cara de las personas y el título a la vez.
- **Fotos generadas con IA**, no de banco de imágenes: no había fotos libres de pymes colombianas con el tono aspiracional que se buscaba. Héroe: socios de una empacadora de aguacate. Requisitos: el dueño de un taller mecánico.
- **Cada tarjeta muestra un pedazo de producto** (la lista de papeles, el seguimiento, el calendario de cobros) en lugar de un ícono suelto. Son decorativos (`aria-hidden`).
- **Un solo momento de movimiento por sección.** Las cifras cuentan hasta su valor, las barras del logo crecen y la línea de pasos se llena al entrar en pantalla. Al pasar el cursor no se mueve el elemento señalado, y al presionarlo se encoge un poco. Con «reducir movimiento» todo aparece ya quieto.
- **Se conserva el antetítulo del héroe** («Crédito para pymes»), aunque las guías de diseño lo desaconsejan: lo piden las pautas.
- **Espera del análisis.** Las barras del logo se arman, una línea avanza y los tres mensajes de las pautas se marcan uno a uno. No se muestra ningún dato encontrado.

## Formularios

- **React Aria Components para todos los controles**: campos, selects (con búsqueda para departamento y municipio), casillas, opciones, códigos, archivos y el deslizador del simulador. Las listas desplegables se ven y se usan igual en todos los navegadores, con teclado y lector de pantalla. El administrador también: números con formato colombiano (%, $) y fechas por partes con calendario.
- **El dígito de verificación no parte su etiqueta**: la caja mide lo que mide su texto.

## Ajustes de la landing (diciembre de 2026)

- **Sin cupo de ejemplo bajo la foto.** La confianza va en su propia franja: el dato centrado y tres sellos con un ícono grande sobre degradado de marca y el texto debajo.
- **Simulador con valores mínimos.** Muestra la cuota, la tasa y el total desde la tasa más baja, con la nota de que se revisan al terminar el estudio. El aviso legal de las pautas se mantiene igual. Esto cambia el «en rango» de la sección 4 de las pautas a pedido del cliente.
- **Textos cambiados a pedido del cliente:** «Conoce tu cupo estimado» con «Estimación aproximada, no vinculante»; «Un crédito que se adapta a tu negocio» en lugar de «Pensado para cómo funciona tu caja»; el tercer testimonio habla de la asesoría para volver a solicitar.
- **Testimonios sin la etiqueta «Ejemplo ilustrativo»,** a pedido del cliente. Las pautas la pedían (sección 4); los testimonios siguen siendo ficticios.
- **Movimiento lento.** El patrón de barras de «Tu empresa, protegida» sube 120 px cada 90 s. La última palabra de «Lo que necesitas para empezar» cambia cada 4 s, letra por letra; el lector de pantalla oye siempre el título fijo y con «reducir movimiento» se queda en «empezar».

## Vistas internas

- **Un encabezado para el asesor y el administrador.** Junto al logo va el menú de la vista; a la derecha, la persona y su rol, que se cambia desde una lista: Asesora comercial, Analista de riesgo o Aprobador. Las personas son ficticias. Elegir el asesor lleva a `/asesor`; elegir un rol de riesgo, al administrador. El rol del administrador se guarda con su configuración; el del asesor sale de la ruta.
- **Actividad del asesor.** Arriba, una tarjeta por estado con su conteo: tocarla filtra la lista. Abajo, los desembolsos de los últimos 12 meses en columnas. El mes elegido muestra a quién se le desembolsó, cuánto, plazo, tasa y cómo empezó la solicitud. El historial es simulado y estable (`src/asesor/historial.ts`) y lo dice debajo de la gráfica. Los desembolsos reales de la sesión se suman a su mes.
- **El detalle de una solicitud abre en un panel lateral**, sin mover la lista ni los filtros. Ocupa el 60 % del ancho, todo el ancho en celular. El velo azul noche al 50 % deja el fondo inerte. La ruta `/asesor/:id` lo abre, así que también se puede compartir.
- **Cómo empezó la solicitud** (`origen`): autogestión o con asesor. No cambia cuando un asesor la retoma después; si el cliente pidió ayuda a mitad de camino, se nota al lado.
- **«Retomar con el cliente» no aparece en una solicitud cerrada.** Con un «No pudimos validar» o un «No por ahora» el cliente no tiene una pantalla para seguir, y el botón lo dejaba frente a su propio mensaje de cierre. En su lugar, el panel explica qué sigue. En las demás, dice en qué pantalla quedó el cliente.
- **Administrador por secciones.** Un inicio con un botón grande por sección, que dice cómo está hoy (perfiles activos, usura y vigencia, umbral del asesor, versión vigente). Los perfiles son un CRUD: lista con orden, estado y acciones (editar, duplicar, activar o desactivar, eliminar, subir y bajar) y un formulario para crear o editar.
- **Copia de trabajo.** Lo que se cambia en cualquier sección se junta en una edición que se guarda en el navegador. Una barra abajo cuenta los cambios y abre la revisión con el motivo para proponerlos. La doble aprobación no cambia: nada llega al motor hasta que un Aprobador publique lo que propuso otra persona. Borrar un perfil o cambiar el orden también aparece en la lista de cambios, porque el motor toma el primer perfil que se cumpla.
- **Sin el aviso fijo del administrador,** a pedido del cliente. Las pautas lo pedían (sección 7): «Los valores predeterminados son supuestos de diseño…». Los valores siguen siendo supuestos y ninguna regla usa atributos protegidos.
- **Una sombra, solo en los indicadores del asesor,** a pedido del cliente, porque se confundían con el fondo. Es el token `shadow-indicador`, en azul noche y muy suave. El resto del diseño sigue plano, como pide `design.md`.

## Flujo de solicitud

- **En pantallas grandes, el formulario va en una tarjeta con la ruta al lado.** El panel muestra los cuatro tramos con su tiempo, dónde va la persona y una promesa de seguridad del tramo. Usa los textos de la landing y nunca muestra un dato encontrado. En celular y tableta el flujo queda como estaba, con el botón principal fijo abajo.
- **El cupo, la oferta y el desembolso cuentan hasta su valor** al aparecer. El lector de pantalla oye solo la cifra final.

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
