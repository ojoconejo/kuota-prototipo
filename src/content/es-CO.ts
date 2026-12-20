/** Todo el texto visible de la aplicación. Los componentes no llevan texto escrito. */

const tramos = ['Tu empresa', 'Tu cupo', 'Verificación y documentos', 'Firma y desembolso'] as const

export const textos = {
  comun: {
    marca: 'kuota',
    irAlInicio: 'Kuota, ir al inicio',
    saltar: 'Saltar al contenido',
    atras: 'Atrás',
    continuar: 'Continuar',
    avisoPrototipo:
      'Prototipo con fines de demostración. Kuota es una marca ficticia y los datos son simulados.',
    tituloPagina: (pantalla: string) => `${pantalla} · Kuota`,
    enConstruccion: 'Pantalla en construcción',
    llegaEnFase: (fase: number) => `Su contenido llega en la fase ${fase}.`,
  },

  tramos: {
    progreso: (actual: number) => `Paso ${actual} de ${tramos.length} · ${tramos[actual - 1]}`,
  },

  inicio: {
    titulo: 'Crédito para tu empresa, sin miedo',
    descripcion:
      'La base del prototipo está lista. La página de inicio definitiva y el simulador llegan en la fase 2.',
    recorrer: 'Recorrer la solicitud',
    componentes: 'Ver los componentes',
    asesor: 'Vista del asesor',
    admin: 'Administrador',
    otrasVistas: 'Otras vistas',
  },

  solicitud: {
    inicio: '¿Para quién es el crédito?',
    empresa: 'NIT de la empresa',
    necesidad: 'Tu necesidad',
    ventas: 'Ventas y quien solicita',
    contacto: 'Contacto',
    autorizacion: 'Autorizaciones',
    analisis: 'Estamos revisando',
    resultado: 'Tu cupo estimado',
    identidad: 'Verifica tu identidad',
    facultades: 'Facultades del representante',
    datos: 'Confirma los datos de tu empresa',
    documentos: 'Solo lo que falta',
    estado: 'En qué va tu solicitud',
    oferta: 'Tu oferta',
    firma: 'Firma en línea',
    cuenta: 'Cuenta para el desembolso',
    desembolso: 'Listo',
  },

  asesor: { titulo: 'Vista del asesor' },
  admin: { titulo: 'Administrador de perfiles' },

  noEncontrada: {
    titulo: 'No encontramos esta página',
    descripcion: 'Puede que el enlace esté incompleto. Vuelve al inicio y sigue desde ahí.',
    volver: 'Volver al inicio',
  },

  componentes: {
    titulo: 'Componentes',
    descripcion: 'Las piezas con las que se arman todas las pantallas.',
    botones: 'Botones',
    primario: 'Conocer mi cupo estimado',
    secundario: 'Hablar con un asesor',
    fantasma: 'Primero quiero simular mi cuota',
    inactivo: 'Autorizo y quiero ver mi cupo',
    motivoInactivo: 'Para seguir necesitamos las dos autorizaciones obligatorias.',
    campos: 'Campos',
    nombre: 'Nombre',
    ayudaCorreo: 'Si puedes, usa el correo de la empresa.',
    correo: 'Correo de contacto',
    ventas: 'Ventas aproximadas del último año',
    nit: 'NIT de la empresa',
    errorNit: 'Revisa el número: el dígito de verificación no coincide.',
    plazo: 'Plazo',
    eligePlazo: 'Elige un plazo',
    plazos: [6, 12, 18, 24, 36].map((meses) => ({
      value: String(meses),
      label: `${meses} meses`,
    })),
    seleccion: 'Selección',
    paraQuien: '¿Para quién es el crédito?',
    empresa: 'Para mi empresa',
    empresaDetalle: 'Tiene NIT',
    persona: 'Soy persona natural con negocio',
    casilla: 'Autorizo consultar centrales de riesgo y fuentes públicas para estudiar mi solicitud.',
    alertas: 'Alertas',
    alertasEjemplo: [
      { tone: 'success', titulo: 'Documento revisado', texto: 'Se lee bien y está vigente.' },
      { tone: 'info', titulo: 'Por qué lo pedimos', texto: 'Nos ayuda a calcular una cuota cómoda.' },
      { tone: 'warning', titulo: 'Falta un documento', texto: 'Sube el extracto de noviembre.' },
      { tone: 'error', titulo: 'No pudimos leer el archivo', texto: 'Intenta con una foto más clara.' },
      { tone: 'neutral', titulo: 'Por ahora no', texto: 'Te explicamos las razones y qué puedes hacer.' },
    ],
    pasos: 'Indicador de pasos',
    monto: 'Monto',
    montoAntetitulo: 'Tu cupo estimado',
    montoAviso: 'Este valor es una estimación: no es una aprobación ni una oferta vinculante.',
  },
} as const
