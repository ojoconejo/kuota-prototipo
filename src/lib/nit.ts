const PESOS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71]

export const soloDigitos = (texto: string) => texto.replace(/\D/g, '')

/** Dígito de verificación de la DIAN: pesos desde la derecha y módulo 11. */
export function digitoVerificacion(nit: string) {
  const suma = [...soloDigitos(nit)]
    .reverse()
    .reduce((total, digito, i) => total + Number(digito) * (PESOS[i] ?? 0), 0)
  const resto = suma % 11
  return String(resto < 2 ? resto : 11 - resto)
}

/** 900111111 → 900.111.111 */
export const conPuntos = (digitos: string) =>
  soloDigitos(digitos).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

export const nitCompleto = (nit: string) => `${conPuntos(nit)}-${digitoVerificacion(nit)}`
