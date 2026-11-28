import { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

type Variante = 'primary' | 'secondary' | 'ghost' | 'warning' | 'danger'
type Tamanho = 'sm' | 'md' | 'lg'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  tamanho?: Tamanho
  carregando?: boolean
  children: ReactNode
}

const variantes: Record<Variante, string> = {
  primary: 'bg-primary text-white hover:bg-primary-dark active:bg-primary-dark',
  secondary: 'bg-secondary-soft text-secondary hover:bg-secondary/20',
  ghost: 'bg-transparent text-text-muted hover:bg-surface-muted',
  warning: 'bg-warning text-white hover:bg-warning/90',
  danger: 'bg-danger text-white hover:bg-danger/90',
}

const tamanhos: Record<Tamanho, string> = {
  sm: 'px-4 py-2 text-sm min-h-[36px]',
  md: 'px-5 py-3 text-base min-h-[44px]',
  lg: 'px-6 py-4 text-base min-h-[52px]',
}

export function Button({
  variante = 'primary',
  tamanho = 'md',
  carregando = false,
  children,
  className = '',
  disabled,
  ...rest
}: Props) {
  return (
    <button
      className={`rounded-xl font-medium inline-flex items-center justify-center gap-2 transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none ${variantes[variante]} ${tamanhos[tamanho]} ${className}`}
      disabled={disabled || carregando}
      {...rest}
    >
      {carregando && <Loader2 size={18} className="animate-spin" />}
      {children}
    </button>
  )
}
