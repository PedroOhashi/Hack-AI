import { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

export function Toggle({ ligado, onChange, rotulo }: { ligado: boolean; onChange: (v: boolean) => void; rotulo?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      onClick={() => onChange(!ligado)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0 ${ligado ? 'bg-primary' : 'bg-surface-muted'}`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${ligado ? 'translate-x-[22px]' : 'translate-x-0.5'}`}
      />
    </button>
  )
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  rotulo?: string
  erro?: string
}

export function Input({ rotulo, erro, className = '', ...rest }: InputProps) {
  return (
    <label className="block">
      {rotulo && <span className="block text-sm font-medium text-text mb-1.5">{rotulo}</span>}
      <input
        className={`w-full min-h-[44px] px-4 rounded-xl border bg-surface text-text text-base outline-none transition-colors focus:border-primary placeholder:text-text-muted/60 ${erro ? 'border-danger' : 'border-surface-muted'} ${className}`}
        {...rest}
      />
      {erro && <span className="block text-xs text-danger mt-1">{erro}</span>}
    </label>
  )
}

export function TextArea({ rotulo, className = '', ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { rotulo?: string }) {
  return (
    <label className="block">
      {rotulo && <span className="block text-sm font-medium text-text mb-1.5">{rotulo}</span>}
      <textarea
        className={`w-full px-4 py-3 rounded-xl border border-surface-muted bg-surface text-text text-base outline-none focus:border-primary placeholder:text-text-muted/60 min-h-[88px] ${className}`}
        {...rest}
      />
    </label>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  rotulo?: string
  children: ReactNode
}

export function Select({ rotulo, children, className = '', ...rest }: SelectProps) {
  return (
    <label className="block">
      {rotulo && <span className="block text-sm font-medium text-text mb-1.5">{rotulo}</span>}
      <select
        className={`w-full min-h-[44px] px-4 rounded-xl border border-surface-muted bg-surface text-text text-base outline-none focus:border-primary ${className}`}
        {...rest}
      >
        {children}
      </select>
    </label>
  )
}

export function Slider({
  valor,
  onChange,
  min = 0,
  max = 100,
  passo = 1,
  rotulo,
}: {
  valor: number
  onChange: (v: number) => void
  min?: number
  max?: number
  passo?: number
  rotulo?: string
}) {
  return (
    <label className="block">
      {rotulo && <span className="block text-sm font-medium text-text mb-1.5">{rotulo}</span>}
      <input
        type="range"
        min={min}
        max={max}
        step={passo}
        value={valor}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary h-6"
      />
    </label>
  )
}

export function Checkbox({
  marcado,
  onChange,
  children,
}: {
  marcado: boolean
  onChange: (v: boolean) => void
  children: ReactNode
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer min-h-[44px]">
      <input
        type="checkbox"
        checked={marcado}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-5 h-5 accent-primary shrink-0"
      />
      <span className="text-sm text-text leading-snug">{children}</span>
    </label>
  )
}
