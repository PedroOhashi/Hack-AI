import { ReactNode } from 'react'

type Cor = 'primary' | 'secondary' | 'warning' | 'danger' | 'neutral' | 'low' | 'mid' | 'high'

const cores: Record<Cor, string> = {
  primary: 'bg-primary-soft text-primary-dark',
  secondary: 'bg-secondary-soft text-secondary',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-surface-muted text-text-muted',
  low: 'bg-risk-low/15 text-[#4C7A50]',
  mid: 'bg-risk-mid/20 text-[#8A6D1F]',
  high: 'bg-risk-high/15 text-warning',
}

export function Badge({ cor = 'neutral', children, className = '' }: { cor?: Cor; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cores[cor]} ${className}`}>
      {children}
    </span>
  )
}

export const Chip = Badge
