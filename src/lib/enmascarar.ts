/** Últimos cuatro: •••• 0111 */
export const ultimosCuatro = (numero: string) => `•••• ${numero.slice(-4)}`

/** maria@empresa.com → m••••@e••••.com */
export const correoOculto = (correo: string) =>
  correo.replace(/^(.)[^@]*@(.).*(\.[^.]+)$/, '$1••••@$2••••$3')
