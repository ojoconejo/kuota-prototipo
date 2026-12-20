import { CircleAlert, CircleCheck, Info, Scale, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { HTMLAttributes, ReactNode } from 'react'

export type AlertTone = 'success' | 'info' | 'warning' | 'error' | 'neutral'

const tones: Record<AlertTone, { icon: LucideIcon; box: string; accent: string }> = {
  success: { icon: CircleCheck, box: 'border-success bg-success-bg', accent: 'text-success' },
  info: { icon: Info, box: 'border-info bg-info-bg', accent: 'text-info' },
  warning: { icon: TriangleAlert, box: 'border-warning bg-warning-bg', accent: 'text-warning' },
  error: { icon: CircleAlert, box: 'border-error bg-error-bg', accent: 'text-error' },
  neutral: { icon: Scale, box: 'border-kuota-navy bg-navy-tint', accent: 'text-kuota-navy' },
}

interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone
  title: string
  children?: ReactNode
}

/** Si aparece después de una acción, pásale role="status" (o "alert" si es urgente). */
export function Alert({ tone = 'info', title, children, className = '', ...props }: AlertProps) {
  const { icon: Icon, box, accent } = tones[tone]
  return (
    <div className={`flex gap-16 rounded-xl border-l-4 p-16 ${box} ${className}`} {...props}>
      <Icon aria-hidden size={20} strokeWidth={1.75} className={`mt-2 shrink-0 ${accent}`} />
      <div className="min-w-0">
        <p className={`font-semibold ${accent}`}>{title}</p>
        {children && <div className="text-body-sm">{children}</div>}
      </div>
    </div>
  )
}
