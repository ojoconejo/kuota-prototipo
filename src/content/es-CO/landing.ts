export const landing = {
  tituloPagina: 'Crédito para pymes',
  nav: {
    etiqueta: 'Secciones',
    enlaces: [
      { id: 'como-funciona', texto: 'Cómo funciona' },
      { id: 'simulador', texto: 'Simulador' },
      { id: 'seguridad', texto: 'Seguridad' },
      { id: 'preguntas', texto: 'Preguntas' },
    ],
    asesor: 'Hablar con un asesor',
    cupo: 'Conocer mi cupo',
    abrirMenu: 'Abrir menú',
    cerrarMenu: 'Cerrar menú',
  },
  heroe: {
    antetitulo: 'Crédito para pymes',
    titulo: 'Descubre en 5\u00a0minutos cuánto puede crecer tu empresa',
    subtitulo:
      'Consulta sin compromiso cuánto crédito podría recibir tu pyme. Sin papeles para empezar y con la cuota clara desde el primer minuto.',
    boton: 'Conocer mi cupo estimado',
    simular: 'Primero quiero simular mi cuota',
    fichas: ['Sin costo', 'Sin documentos para empezar', 'Respuesta al instante'],
    foto: 'Dueño de un taller ajusta un motor en su banco de trabajo',
    ejemplo: 'Ejemplo ilustrativo',
  },
  credibilidad: {
    dato: 'Más de 150.000 personas ya han financiado sus planes con Kuota',
    sellos: [
      'Consultamos solo con tu autorización',
      'Tus datos protegidos (Ley 1581)',
      'Desembolso solo a la cuenta de tu empresa',
    ],
  },
  empatia: {
    titulo: 'Sabemos lo que cuesta pedir un crédito',
    tarjetas: [
      {
        miedo: 'Papeles que ya entregaste',
        respuesta: 'Consultamos lo que es público y te pedimos solo lo que falta.',
      },
      {
        miedo: 'Esperar sin saber nada',
        respuesta: 'Ves en qué va tu solicitud y cuánto falta.',
      },
      {
        miedo: 'Miedo a un no',
        respuesta: 'Si hoy no es posible, te decimos por qué y qué mejorar.',
      },
    ],
  },
  pasos: {
    titulo: 'Cuatro pasos, a tu ritmo',
    lista: [
      { titulo: 'Cuéntanos de tu empresa', tiempo: 'Unos 2 minutos' },
      { titulo: 'Recibe tu cupo estimado', tiempo: 'Al instante' },
      { titulo: 'Verifica tu identidad y sube solo lo que falta', tiempo: 'Cuando te quede bien' },
      {
        titulo: 'Firma en línea y recibe el dinero en la cuenta de tu empresa',
        tiempo: 'Hasta 24 horas hábiles',
      },
    ],
    nota: 'Puedes guardar y seguir después, o pedir que un asesor te acompañe.',
  },
  simulador: {
    titulo: 'Haz cuentas antes de decidir',
    monto: '¿Cuánto necesitas?',
    montoDeslizador: 'Monto, con deslizador',
    rangoMonto: (minimo: string, maximo: string) => `Entre ${minimo} y ${maximo}.`,
    plazo: '¿En cuánto tiempo quieres pagarlo?',
    destino: '¿Para qué lo vas a usar?',
    cuota: 'Cuota mensual estimada',
    tasa: 'Tasa efectiva anual',
    total: 'Total a pagar',
    rango: (desde: string, hasta: string) => `${desde} a ${hasta}`,
    aviso: (piso: string, techo: string) =>
      `Es una simulación con tasas entre ${piso} y ${techo} E.A. Tu tasa depende del estudio y nunca supera el máximo legal.`,
    boton: 'Quiero saber mi cupo real',
  },
  beneficios: {
    titulo: 'Pensado para cómo funciona tu caja',
    tarjetas: [
      {
        titulo: 'Respuesta en minutos',
        texto: 'Tu cupo estimado aparece al terminar el formulario.',
      },
      {
        titulo: 'Pagas según tus cobros',
        texto: 'Eliges el día de pago que calza con lo que te pagan tus clientes.',
      },
      {
        titulo: 'Costo claro desde el inicio',
        texto: 'Tasa, comisiones y seguro antes de firmar.',
      },
      {
        titulo: 'Un asesor cuando lo necesites',
        texto: 'Retoma desde donde vas, sin que repitas nada.',
      },
    ],
  },
  seguridad: {
    titulo: 'Tu empresa, protegida',
    promesas: [
      'Verificamos que quien pide sea quien representa a la empresa.',
      'El dinero solo va a una cuenta a nombre de tu empresa.',
      'Avisamos al correo que tu empresa registró en la Cámara de Comercio.',
      'Nunca te pediremos claves, códigos ni pagos por WhatsApp.',
    ],
  },
  requisitos: {
    titulo: 'Lo que necesitas para empezar',
    lista: [
      'El NIT de la empresa',
      'La cédula del representante legal',
      'Tus ventas aproximadas del último año',
    ],
    nota: 'Ideal para empresas con al menos 12 meses de matrícula. ¿Tu negocio aún no tiene RUT o eres persona natural?',
    asesor: 'Un asesor te orienta',
    foto: 'Dueña de un puesto de comidas en una plaza de mercado, con su delantal blanco',
  },
  testimonios: {
    titulo: 'Así se siente pedirlo con calma',
    etiqueta: 'Ejemplo ilustrativo',
    citas: [
      {
        texto: 'Supe cuánto me podían prestar antes de buscar un solo papel.',
        nombre: 'Marcela',
        cargo: 'Gerente de una distribuidora',
        ciudad: 'Medellín',
      },
      {
        texto: 'Elegí pagar el 15, que es cuando ya me pagaron mis clientes.',
        nombre: 'Wilson',
        cargo: 'Dueño de un taller',
        ciudad: 'Itagüí',
      },
      {
        texto: 'Me dijeron que todavía no, pero también qué mejorar y cuándo volver.',
        nombre: 'Paola',
        cargo: 'Dueña de una cafetería',
        ciudad: 'Cali',
      },
    ],
  },
  preguntas: {
    titulo: 'Preguntas frecuentes',
    lista: (piso: string, techo: string) => [
      {
        pregunta: '¿Consultar mi cupo me compromete?',
        respuesta:
          'No. El cupo estimado es una referencia sin costo. Solo hay crédito si, al final, aceptas una oferta y la firmas.',
      },
      {
        pregunta: '¿Qué consultan y para qué?',
        respuesta:
          'Con tu autorización revisamos el registro de tu empresa en la Cámara de Comercio, su estado tributario, su historia de crédito y listas de control. Lo usamos solo para estudiar tu solicitud.',
      },
      {
        pregunta: '¿Qué tasa voy a pagar?',
        respuesta: `Depende del estudio de tu empresa. Hoy nuestras tasas van de ${piso} a ${techo} efectivo anual, siempre por debajo del máximo legal. Verás la tasa, la cuota y el costo total antes de firmar.`,
      },
      {
        pregunta: '¿Qué documentos necesito?',
        respuesta:
          'Para empezar, ninguno. Después te pedimos solo lo que no podamos consultar, por ejemplo extractos o estados financieros. Si tu contador los tiene, puedes invitarlo a subirlos.',
      },
      {
        pregunta: '¿Cuánto se demora?',
        respuesta:
          'El cupo estimado sale en minutos. Con los documentos completos, la respuesta final llega el mismo día o en máximo 2 días hábiles, y el desembolso hasta 24 horas hábiles después de firmar.',
      },
      {
        pregunta: '¿Y si me dicen que no?',
        respuesta:
          'Te explicamos las razones, qué puedes mejorar y cuándo vale la pena volver a intentarlo. También puedes pedirlas por escrito.',
      },
      {
        pregunta: '¿Cómo sé que me contacta Kuota de verdad?',
        respuesta:
          'Te escribimos desde un correo @kuota.co y el asesor se presenta con su nombre. Nunca pedimos claves, códigos de verificación ni pagos por adelantado.',
      },
      {
        pregunta: '¿Puedo hacerlo con un asesor?',
        respuesta:
          'Sí. En cualquier paso puedes pedir que un asesor te acompañe, y retoma desde donde vas.',
      },
    ],
  },
  cierre: {
    titulo: 'Tu próximo paso puede tomar 5 minutos.',
    boton: 'Conocer mi cupo estimado',
    linea: 'Sin costo y sin compromiso.',
  },
  pie: {
    etiqueta: 'Información legal',
    enlaces: [
      'Términos',
      'Política de datos',
      'Defensor del Consumidor Financiero',
      'Canal de quejas',
      'Contacto oficial',
    ],
  },
} as const

export const contactoAsesor = {
  titulo: 'Hablemos',
  intro: 'Déjanos tus datos y un asesor te escribe. No te pediremos claves, códigos ni pagos.',
  nombre: 'Nombre',
  celular: 'Celular',
  correo: 'Correo',
  mensaje: '¿En qué te ayudamos? (opcional)',
  enviar: 'Pedir que me contacten',
  listo: 'Recibimos tu mensaje',
  compromiso: (fecha: string) =>
    `Un asesor te contactará antes del ${fecha}, desde un correo @kuota.co y con su nombre.`,
  cerrar: 'Cerrar',
  entendido: 'Entendido',
  mensajeEnviado: (fecha: string) =>
    `Recibimos tu solicitud de contacto. Un asesor te escribirá antes del ${fecha}.`,
} as const
