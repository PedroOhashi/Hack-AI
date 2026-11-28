import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, MapPin, PhoneCall, RefreshCcw, Check } from 'lucide-react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { useStore } from '../../store/useStore'
import appsJson from '../../data/apps-conectaveis.json'

const permissoes = [
  { icone: Bell, nome: 'Notificações' },
  { icone: MapPin, nome: 'Localização sempre' },
  { icone: PhoneCall, nome: 'Chamadas' },
  { icone: RefreshCcw, nome: 'Rodar em segundo plano' },
]

export default function Concluido() {
  const navigate = useNavigate()
  const { usuario, appsConectados, contatosSeguranca, configCascata, concluirOnboarding } = useStore()
  const [permitidas, setPermitidas] = useState<string[]>([])

  const nome = usuario.nome || 'Ana'
  const appsNomes = (appsJson as { id: string; nome: string }[])
    .filter((a) => appsConectados.includes(a.id))
    .map((a) => a.nome)

  const finalizar = (demo: boolean) => {
    concluirOnboarding(demo)
    navigate('/inicio')
  }

  return (
    <div className="flex-1 flex flex-col items-center px-6 pt-8 pb-8">
      <svg viewBox="0 0 64 64" className="w-24 h-24">
        <motion.circle
          cx="32" cy="32" r="28" fill="#E3F1F0"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.3 }}
          style={{ transformOrigin: 'center' }}
        />
        <path
          d="M20 33l8 8 16-16"
          fill="none" stroke="#3A8E8C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
          className="check-draw"
        />
      </svg>

      <h1 className="font-title font-bold text-2xl text-text mt-4">Tudo pronto, {nome}!</h1>
      <p className="text-text-muted text-sm mt-2 text-center leading-relaxed">
        Nos próximos <strong>7 dias</strong> vou observar sua rotina para aprender o que é normal
        para você. Durante esse período, só vou agir se você apertar o botão de pânico.
      </p>

      <Card className="w-full mt-6">
        <p className="font-medium text-text text-sm mb-2">Resumo da configuração</p>
        <div className="flex flex-wrap gap-1.5">
          {appsNomes.length > 0
            ? appsNomes.map((n) => <Badge key={n} cor="primary">{n}</Badge>)
            : <span className="text-xs text-text-muted">Nenhum app conectado</span>}
        </div>
        <p className="text-xs text-text-muted mt-3">
          {contatosSeguranca.length} contato(s) de segurança · notificação {configCascata.esperaNotificacaoMin} min →
          ligação {configCascata.esperaLigacaoMin} min → contatos
        </p>
      </Card>

      <Card className="w-full mt-3">
        <p className="font-medium text-text text-sm mb-2">Permissões do sistema</p>
        <div className="space-y-2">
          {permissoes.map(({ icone: Icone, nome }) => {
            const ok = permitidas.includes(nome)
            return (
              <div key={nome} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-text">
                  <Icone size={16} className="text-text-muted" /> {nome}
                </span>
                {ok ? (
                  <Badge cor="primary"><Check size={12} /> Permitido</Badge>
                ) : (
                  <Button tamanho="sm" variante="secondary" onClick={() => setPermitidas((p) => [...p, nome])}>
                    Permitir
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      <div className="mt-auto w-full pt-6 space-y-1">
        <Button tamanho="lg" className="w-full" onClick={() => finalizar(false)}>
          Ir para o início
        </Button>
        <button
          onClick={() => finalizar(true)}
          className="w-full text-xs text-text-muted py-3 min-h-[44px]"
        >
          Pular aprendizado (modo demonstração)
        </button>
      </div>
    </div>
  )
}
