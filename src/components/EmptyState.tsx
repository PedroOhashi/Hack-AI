import { LucideIcon } from 'lucide-react'
import { ReactNode } from 'react'

export function EmptyState({
  icone: Icone,
  titulo,
  texto,
  acao,
}: {
  icone: LucideIcon
  titulo: string
  texto?: string
  acao?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-6 gap-3">
      <div className="w-16 h-16 rounded-full bg-primary-soft flex items-center justify-center">
        <Icone size={28} className="text-primary" />
      </div>
      <h3 className="font-title font-bold text-text text-lg">{titulo}</h3>
      {texto && <p className="text-sm text-text-muted max-w-[260px]">{texto}</p>}
      {acao}
    </div>
  )
}
