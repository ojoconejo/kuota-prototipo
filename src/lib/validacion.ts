import { z } from 'zod'
import { textos } from '../content/es-CO'

const { errores } = textos

export const texto = z.string().trim().min(1, errores.obligatorio)
export const correo = texto.pipe(z.email(errores.correo))
/** Guarda los 10 dígitos, aunque se escriba con espacios o +57. */
export const celular = z
  .string()
  .transform((valor) => valor.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, ''))
  .pipe(z.string().regex(/^3\d{9}$/, errores.celular))
