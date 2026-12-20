import { useId, type ButtonHTMLAttributes, type MouseEvent } from 'react'
import { Link, type LinkProps } from 'react-router'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-aqua text-kuota-navy hover:bg-aqua-hover active:bg-aqua-active',
  secondary: 'border-[1.5px] border-kuota-navy text-kuota-navy hover:bg-aqua-mist',
  ghost: 'border border-mist-white/70 text-mist-white hover:bg-mist-white/12',
}

const sizes: Record<Size, string> = { md: 'min-h-48', lg: 'min-h-56' }

const base =
  'inline-flex items-center justify-center gap-8 rounded-full px-28 py-8 text-center text-body font-semibold transition-colors duration-120'

interface Look {
  variant?: Variant
  size?: Size
  className?: string
}

interface ButtonProps extends Look, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'> {
  /** Si viene, el botón queda inactivo y el motivo se muestra debajo. */
  disabledReason?: string
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabledReason,
  onClick,
  ...props
}: ButtonProps) {
  const reasonId = useId()
  if (!disabledReason) {
    return (
      <button
        type={type}
        onClick={onClick}
        className={`${base} ${sizes[size]} cursor-pointer ${variants[variant]} ${className}`}
        {...props}
      />
    )
  }
  // aria-disabled en vez de disabled: conserva el foco, así el teclado y el
  // lector de pantalla llegan al motivo.
  return (
    <div className={`flex flex-col gap-8 ${className}`}>
      <button
        {...props}
        type={type}
        aria-disabled
        aria-describedby={reasonId}
        onClick={(event: MouseEvent) => event.preventDefault()}
        className={`${base} ${sizes[size]} cursor-not-allowed bg-disabled-bg text-field`}
      />
      <p id={reasonId} className="text-body-sm text-ash">
        {disabledReason}
      </p>
    </div>
  )
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: Look & LinkProps) {
  return <Link className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />
}
