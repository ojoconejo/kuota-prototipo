import { ArrowRight } from 'lucide-react'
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
  'group/boton inline-flex items-center justify-center gap-8 rounded-full px-28 py-8 text-center text-body font-semibold transition-[background-color,border-color,color,scale] duration-150 ease-out active:scale-97'

/** Flecha que avanza al pasar el puntero: solo en los botones que llevan a otra pantalla. */
function Flecha() {
  return (
    <ArrowRight
      aria-hidden
      size={20}
      strokeWidth={2}
      className="-mr-4 shrink-0 transition-transform duration-200 ease-out group-hover/boton:translate-x-4"
    />
  )
}

interface Look {
  variant?: Variant
  size?: Size
  className?: string
  /** Agrega la flecha de avance. */
  flecha?: boolean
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
  flecha,
  children,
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
      >
        {children}
        {flecha && <Flecha />}
      </button>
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
        className={`${base} ${sizes[size]} cursor-not-allowed bg-disabled-bg text-field active:scale-100`}
      >
        {children}
      </button>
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
  flecha,
  children,
  ...props
}: Look & LinkProps) {
  return (
    <Link className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
      {flecha && <Flecha />}
    </Link>
  )
}
