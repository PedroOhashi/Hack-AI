import { useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, PhoneCall, Play, Siren } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Checkbox, Select } from '../../components/Form'
import { useStore } from '../../store/useStore'

export default function CascataPerfil() {
  const navigate = useNavigate()
  const { configCascata, setConfigCascata } = useStore()
  const totalMin = configCascata.esperaNotificacaoMin + configCascata.esperaLigacaoMin

  return (
    <div>
      <Header titulo="Cascata de segurança" voltar />
      <div className="px-4 pb-8 space-y-4">
        <p className="text-sm text-text-muted">
          Se algo mudar bruscamente na sua rotina, o agente age em etapas — cada uma só acontece se a anterior falhar.
        </p>

        <div className="space-y-0">
          <Card>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-soft flex items-center justify-center shrink-0">
                <Bell size={18} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-text text-sm">1. Notificação</p>
                <p className="text-xs text-text-muted mt-0.5">Pergunto se está tudo bem.</p>
                <Select
                  rotulo="Esperar resposta por"
                  value={configCascata.esperaNotificacaoMin}
                  onChange={(e) => setConfigCascata({ esperaNotificacaoMin: Number(e.target.value) })}
                  className="mt-2"
                >
                  {[1, 2, 5, 10].map((m) => <option key={m} value={m}>{m} min</option>)}
                </Select>
              </div>
            </div>
          </Card>
          <div className="flex justify-center py-1"><ChevronDown size={18} className="text-text-muted" /></div>
          <Card>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-soft flex items-center justify-center shrink-0">
                <PhoneCall size={18} className="text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-text text-sm">2. Ligação da IA</p>
                <p className="text-xs text-text-muted mt-0.5">Uma IA te liga e pede sua palavra de segurança.</p>
                <Select
                  rotulo="Esperar por"
                  value={configCascata.esperaLigacaoMin}
                  onChange={(e) => setConfigCascata({ esperaLigacaoMin: Number(e.target.value) })}
                  className="mt-2"
                >
                  {[2, 3, 5].map((m) => <option key={m} value={m}>{m} min</option>)}
                </Select>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-sm text-text">Tentar ligar 2 vezes</span>
                  <Checkbox marcado={configCascata.tentarLigarDuasVezes} onChange={(v) => setConfigCascata({ tentarLigarDuasVezes: v })}> </Checkbox>
                </div>
              </div>
            </div>
          </Card>
          <div className="flex justify-center py-1"><ChevronDown size={18} className="text-text-muted" /></div>
          <Card>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-warning/15 flex items-center justify-center shrink-0">
                <Siren size={18} className="text-warning" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-text text-sm">3. Acionar segurança</p>
                <p className="text-xs text-text-muted mt-0.5">
                  Envio sua localização em tempo real para seus contatos e, se configurado, aciono a emergência.
                </p>
                <div className="mt-3 space-y-2">
                  <Checkbox marcado={configCascata.enviarLocalizacao} onChange={(v) => setConfigCascata({ enviarLocalizacao: v })}>
                    Enviar localização em tempo real
                  </Checkbox>
                  <Checkbox marcado={configCascata.enviarAudioAmbiente} onChange={(v) => setConfigCascata({ enviarAudioAmbiente: v })}>
                    Enviar áudio ambiente (simulado)
                  </Checkbox>
                  <Checkbox marcado={configCascata.acionarEmergencia} onChange={(v) => setConfigCascata({ acionarEmergencia: v })}>
                    Acionar serviços de emergência
                  </Checkbox>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card variante="highlight">
          <p className="text-xs font-medium text-text-muted mb-1">Pré-visualização</p>
          <p className="text-sm text-text">
            Se você não responder, seus contatos serão avisados em{' '}
            <strong className="text-primary">{totalMin} minuto{totalMin === 1 ? '' : 's'}</strong>.
          </p>
          <div className="flex items-center gap-1.5 mt-3">
            {[configCascata.esperaNotificacaoMin, configCascata.esperaLigacaoMin].map((m, i) => (
              <div key={i} className="flex-1">
                <div className="h-1.5 rounded-full bg-primary" style={{ opacity: 0.4 + i * 0.3 }} />
                <p className="text-[10px] text-text-muted mt-1 text-center">{i === 0 ? 'notificação' : 'ligação'} · {m} min</p>
              </div>
            ))}
            <div className="flex-1">
              <div className="h-1.5 rounded-full bg-danger/70" />
              <p className="text-[10px] text-text-muted mt-1 text-center">contatos</p>
            </div>
          </div>
        </Card>

        <Button tamanho="lg" className="w-full" onClick={() => navigate('/cascata')}>
          <Play size={16} /> Testar minha cascata
        </Button>
      </div>
    </div>
  )
}
