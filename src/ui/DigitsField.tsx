import { useLayoutEffect, useRef, useState, type ComponentProps } from 'react'
import { ultimosCuatro } from '../lib/enmascarar'
import { conPuntos, soloDigitos } from '../lib/nit'
import { Field } from './Field'

interface DigitsFieldProps extends Omit<
  ComponentProps<typeof Field>,
  'value' | 'onChange' | 'defaultValue' | 'ref'
> {
  /** Solo dígitos, sin puntos. */
  value: string
  onValueChange: (digitos: string) => void
  maxDigits?: number
  /** Dato personal: al salir del campo solo se ven los últimos cuatro dígitos. */
  masked?: boolean
  /** Sin puntos de miles ni recorte de ceros: números de cuenta. */
  plain?: boolean
}

/** Número con puntos de miles mientras se escribe: pesos, NIT y cédula. */
export function DigitsField({
  value,
  onValueChange,
  maxDigits = 12,
  masked,
  plain,
  onBlur,
  onFocus,
  ...props
}: DigitsFieldProps) {
  const [enfocado, setEnfocado] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  /** Dígitos a la derecha del cursor: lo único que no cambia al mover los puntos. */
  const aLaDerecha = useRef<number | null>(null)
  const oculto = masked && !enfocado && value.length > 4
  const texto = oculto ? ultimosCuatro(value) : plain ? value : conPuntos(value)

  useLayoutEffect(() => {
    if (aLaDerecha.current === null || !input.current) return
    let posicion = texto.length
    for (let faltan = aLaDerecha.current; faltan > 0 && posicion > 0; posicion--) {
      if (texto[posicion - 1] !== '.') faltan--
    }
    input.current.setSelectionRange(posicion, posicion)
    aLaDerecha.current = null
  })

  return (
    <Field
      inputMode="numeric"
      autoComplete="off"
      {...props}
      ref={input}
      value={texto}
      onFocus={(event) => {
        setEnfocado(true)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setEnfocado(false)
        onBlur?.(event)
      }}
      onChange={({ target }) => {
        const cursor = target.selectionStart ?? target.value.length
        aLaDerecha.current = soloDigitos(target.value.slice(cursor)).length
        const digitos = soloDigitos(target.value)
        onValueChange((plain ? digitos : digitos.replace(/^0+/, '')).slice(0, maxDigits))
      }}
    />
  )
}
