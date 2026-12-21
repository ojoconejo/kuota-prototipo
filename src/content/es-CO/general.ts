/** Textos que usan varias pantallas. */

const nombresTramos = [
  'Tu empresa',
  'Tu cupo',
  'Verificación y documentos',
  'Firma y desembolso',
] as const

export const comun = {
  marca: 'kuota',
  irAlInicio: 'Kuota, ir al inicio',
  saltar: 'Saltar al contenido',
  atras: 'Atrás',
  continuar: 'Continuar',
  cerrar: 'Cerrar',
  cargando: 'Cargando',
  avisoPrototipo:
    'Prototipo con fines de demostración. Kuota es una marca ficticia y los datos son simulados.',
  tituloPagina: (pantalla: string) => `${pantalla} · Kuota`,
  meses: (cantidad: number) => `${cantidad} ${cantidad === 1 ? 'mes' : 'meses'}`,
  destinos: {
    capital: 'Capital de trabajo',
    inventario: 'Inventario',
    maquinaria: 'Maquinaria',
    deuda: 'Pagar otra deuda',
    otro: 'Otro',
  },
} as const

/** Textos propios de los controles de formulario. */
export const componentesBase = {
  elige: 'Elige una opción',
  sinResultados: 'No hay coincidencias. Revisa cómo lo escribiste.',
  abrirCalendario: 'Abrir el calendario',
  mesAnterior: 'Mes anterior',
  mesSiguiente: 'Mes siguiente',
} as const

export const errores = {
  obligatorio: 'Necesitamos este dato para seguir.',
  correo: 'Revisa el correo: debe verse como nombre@empresa.com.',
  celular: 'Escribe un celular de 10 dígitos que empiece por 3.',
  montoBajo: (minimo: string) => `El monto más bajo que prestamos es ${minimo}.`,
  montoAlto: (maximo: string) => `El monto más alto que prestamos es ${maximo}.`,
} as const

export const tramos = {
  progreso: (actual: number) =>
    `Paso ${actual} de ${nombresTramos.length} · ${nombresTramos[actual - 1]}`,
} as const

export const cupo = {
  antetitulo: 'Tu cupo estimado',
  cuota: (cuota: string, plazo: number) => `Cuota estimada de ${cuota} al mes, a ${plazo} meses`,
  aviso: 'Este valor es una estimación: no es una aprobación ni una oferta vinculante.',
} as const

export const noEncontrada = {
  titulo: 'No encontramos esta página',
  descripcion: 'Puede que el enlace esté incompleto. Vuelve al inicio y sigue desde ahí.',
  volver: 'Volver al inicio',
} as const
