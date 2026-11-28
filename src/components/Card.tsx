import { ReactNode } from 'react'

type Variante = 'default' | 'highlight' | 'alert' | 'danger'

const variantes: Record<Variante, string> = {
  default: 'bg-surface',
  highlight: 'bg-primary-soft',
  alert: 'bg-warning-soft',
  danger: 'bg-danger-soft',
}

export function Card({
  variante = 'default',
  children,
  className = '',
  onClick,
}: {
  variante?: Variante
  children: ReactNode
  className?: string
  onClick?: () => void
}) {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      className={`rounded-2xl shadow-card p-4 ${variantes[variante]} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
