import { Construction } from 'lucide-react'
import { Header } from '../components/Header'
import { EmptyState } from '../components/EmptyState'

export function PaginaProvisoria({ titulo }: { titulo: string }) {
  return (
    <div className="min-h-full flex flex-col">
      <Header titulo={titulo} voltar />
      <EmptyState
        icone={Construction}
        titulo="Em construção"
        texto="Esta tela será implementada nas próximas etapas do protótipo."
      />
    </div>
  )
}
