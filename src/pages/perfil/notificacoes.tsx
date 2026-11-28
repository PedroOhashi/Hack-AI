import { Lock } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Toggle } from '../../components/Form'
import { useStore } from '../../store/useStore'

const grupos: { titulo: string; itens: [string, string][] }[] = [
  {
    titulo: 'Minha proteção',
    itens: [
      ['alertasMapaRota', 'Alertas do mapa e da rota'],
      ['estamosJuntos', 'Estamos juntos'],
      ['amigosChegaram', 'Amigos chegaram em casa'],
    ],
  },
  {
    titulo: 'Comunidade',
    itens: [
      ['relatosPerto', 'Relatos perto de mim'],
      ['relatosBairrosSeguidos', 'Relatos nos bairros que sigo'],
      ['comunidade', 'Reações e respostas nos meus relatos'],
    ],
  },
  {
    titulo: 'Notícias',
    itens: [
      ['noticiasBairros', 'Notícias dos bairros que sigo'],
      ['resumoSemanal', 'Resumo semanal'],
    ],
  },
]

export default function NotificacoesPerfil() {
  const { notificacoes, setNotificacao } = useStore()

  return (
    <div>
      <Header titulo="Notificações" voltar />
      <div className="px-4 pb-8 space-y-4">
        <div className="space-y-3">
          {grupos.map((g) => (
            <Card key={g.titulo}>
              <p className="font-medium text-text text-sm mb-3">{g.titulo}</p>
              <div className="space-y-3">
                {g.itens.map(([k, rotulo]) => (
                  <div key={k} className="flex items-center justify-between">
                    <span className="text-sm text-text flex-1 pr-3">{rotulo}</span>
                    <Toggle ligado={notificacoes[k] ?? true} onChange={(v) => setNotificacao(k, v)} rotulo={rotulo} />
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
        <Card>
          <div className="flex items-center justify-between">
            <div className="flex-1 pr-3">
              <p className="text-sm font-medium text-text flex items-center gap-1.5">
                <Lock size={13} className="text-text-muted" /> Alertas do agente
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                Verificações de segurança e a cascata sempre te avisam — não dá para desligar.
              </p>
            </div>
            <span className="text-xs font-medium text-primary bg-primary-soft px-2.5 py-1 rounded-full">Sempre ativo</span>
          </div>
        </Card>
      </div>
    </div>
  )
}
