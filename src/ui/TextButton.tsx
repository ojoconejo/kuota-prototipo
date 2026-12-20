import type { ButtonHTMLAttributes } from 'react'

/** Acción con aspecto de enlace. */
export function TextButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-44 cursor-pointer items-center gap-8 text-left font-medium text-aqua-deep underline underline-offset-4 hover:no-underline ${className}`}
      {...props}
    />
  )
}
