import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { Button } from './Button'
import { Checkbox } from './Checkbox'
import { Field } from './Field'
import { Money } from './Money'
import { Stepper } from './Stepper'

it('el botón inactivo explica el motivo y no envía el formulario', async () => {
  const enviar = vi.fn((event: React.FormEvent) => event.preventDefault())
  const alHacerClic = vi.fn()
  render(
    <form onSubmit={enviar}>
      <input aria-label="Dato" />
      <Button type="submit" onClick={alHacerClic} disabledReason="Falta autorizar">
        Seguir
      </Button>
    </form>,
  )
  const boton = screen.getByRole('button', { name: 'Seguir' })
  expect(boton).toHaveAccessibleDescription('Falta autorizar')
  await userEvent.click(boton)
  await userEvent.type(screen.getByLabelText('Dato'), 'x{Enter}')
  expect(enviar).not.toHaveBeenCalled()
  expect(alHacerClic).not.toHaveBeenCalled()
})

it('el campo asocia la ayuda y anuncia el error', () => {
  const { rerender } = render(<Field label="NIT" hint="Está en el RUT" />)
  const campo = screen.getByLabelText('NIT')
  expect(campo).toHaveAccessibleDescription('Está en el RUT')
  expect(campo).toBeValid()

  rerender(<Field label="NIT" hint="Está en el RUT" error="Revisa el número" />)
  expect(campo).toBeInvalid()
  expect(campo).toHaveAccessibleDescription('Está en el RUT Revisa el número')
  expect(screen.getByText('Revisa el número').closest('[aria-live="polite"]')).not.toBeNull()
})

it('la casilla nunca viene marcada', async () => {
  render(<Checkbox label="Autorizo" />)
  const casilla = screen.getByRole('checkbox', { name: 'Autorizo' })
  expect(casilla).not.toBeChecked()
  await userEvent.click(screen.getByText('Autorizo'))
  expect(casilla).toBeChecked()
})

it('el indicador dice en qué tramo va', () => {
  render(<Stepper current={2} />)
  expect(screen.getByText('Paso 2 de 4 · Tu cupo')).toBeInTheDocument()
})

it('el monto se lee completo', () => {
  render(<Money value={120_000_000} />)
  expect(screen.getByText('120 millones de pesos')).toBeInTheDocument()
})
