import { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function Header({
  titulo,
  voltar,
  para,
  acao,
}: {
  titulo: string
  voltar?: boolean
  para?: string
  acao?: ReactNode
}) {
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-40 bg-background/90 backdrop-blur px-4 pt-5 pb-3 flex items-center gap-2">
      {voltar && (
        <button
          onClick={() => (para ? navigate(para) : navigate(-1))}
          aria-label="Voltar"
          className="w-11 h-11 -ml-2 flex items-center justify-center rounded-full text-text hover:bg-surface-muted transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
      )}
      <h1 className="flex-1 font-title text-xl font-bold text-text truncate">{titulo}</h1>
      {acao}
    </header>
  )
}
