# Kuota: prototipo

Crédito para pymes colombianas, de la simulación al desembolso. Kuota es una marca ficticia, los datos son simulados y no se presta dinero.

**Ver:** https://ojoconejo.github.io/kuota-prototipo/

| Vista | Ruta |
| --- | --- |
| Landing con simulador | `/` |
| Solicitud (17 pantallas) | `/#/solicitud` |
| Vista del asesor | `/#/asesor` |
| Administrador de perfiles | `/#/admin` |
| Componentes | `/#/componentes` |

## Modo demo

El botón **Demo**, abajo a la izquierda, abre el panel. La tecla `D` oculta o muestra el botón.

- **Código de verificación:** `246810`.
- **Escenarios:** llenan los datos y te dejan en el primer paso.
- **Saltar a una pantalla:** completa lo anterior y va directo.
- **Acciones:** terminar el estudio, simular una demora o aceptar la autorización del cliente.
- **Mensajes enviados:** los correos y avisos simulados. Nunca sale un mensaje real.
- **Datos y fallas:** cambia entre híbrido y solo simulados, o simula que una fuente se cae.

| Escenario | NIT | Termina en |
| --- | --- | --- |
| Preaprobado | 900111111-0 | Cupo por lo pedido |
| Contraoferta | 900222222-6 | Cupo menor al pedido |
| Umbral del asesor | 900333333-1 | Un asesor acompaña |
| No por ahora | 900444444-7 | Sin oferta, con motivo y siguiente paso |
| No pudimos validar | 900555555-2 | Validación con un asesor |
| Empresa reciente | 900666666-8 | No por ahora, con fecha para volver |
| Facultades limitadas | 900777777-3 | Cupo y acta de junta |

Cualquier otro NIT válido también funciona: el RUES se consulta en datos abiertos y lo demás se simula.

**Importante:** la usura precargada vence el 31 de diciembre de 2026. Desde el 1 de enero no salen ofertas hasta cargar la nueva en el administrador: se propone como Analista de riesgo y se publica como Aprobador.

## Correr en tu equipo

Requiere Node 22.

```bash
npm install
npm run dev
```

| Comando | Qué hace |
| --- | --- |
| `npm run lint` | Revisa el código |
| `npm test` | Pruebas del motor, los servicios y los componentes |
| `npm run test:e2e` | Recorridos en el navegador, en móvil y escritorio. Usa Google Chrome |
| `npm run build` | Compila en `dist/` |

Variables opcionales: `VITE_DATA_MODE` (`hybrid` o `mock`) y `VITE_SOCRATA_TOKEN`, para subir el límite de consultas a datos.gov.co.

Cada cambio en `main` se prueba y se publica solo en GitHub Pages. Las decisiones y los supuestos están en [DECISIONES.md](DECISIONES.md).

## Créditos

- Datos abiertos: [RUES](https://www.datos.gov.co/resource/c82u-588k.json?$limit=2) y [DIVIPOLA](https://www.datos.gov.co/resource/gdxc-w37w.json?$limit=2), en datos.gov.co.
- Fotos de Pexels: [taller](https://www.pexels.com/photo/man-using-bench-grinder-1659748/), de Luis Quintero, y [mercado](https://www.pexels.com/photo/woman-in-apron-16864126/), de Israel Torres.
