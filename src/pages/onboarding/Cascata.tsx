import { useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, PhoneCall, Siren } from 'lucide-react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Checkbox, Select, Slider, Toggle } from '../../components/Form'
import { useStore } from '../../store/useStore'

const niveisSensibilidade = [
  { valor: 'tranquilo', rotulo: 'Tranquilo', texto: 'Reage só a mudanças grandes na rotina' },
  { valor: 'equilibrado', rotulo: 'Equilibrado', texto: 'Um meio-termo entre calma e atenção' },
  { valor: 'atento', rotulo: 'Atento', texto: 'Reage a pequenas mudanças de rota' },
] as const

export default function Cascata() {
  const navigate = useNavigate()
  const { configCascata, setConfigCascata } = useStore()
  const indiceSens = niveisSensibilidade.findIndex((n) => n.valor === configCascata.sensibilidade)

  return (
    <div className="flex-1 flex flex-col px-6 pt-2 pb-8">
      <h1 className="font-title font-bold text-2xl text-text">Como devo agir se algo mudar?</h1>
      <p className="text-text-muted text-sm mt-1">Você controla cada etapa da reação.</p>

      <div className="mt-5 space-y-0">
        <Card className="relative">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-soft flex items-center justify-center shrink-0">
              <Bell size={18} className="text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-text text-sm">1. Notificação</p>
              <p className="text-xs text-text-muted mt-0.5">Te envio uma notificação perguntando se está tudo bem.</p>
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
                <Toggle
                  ligado={configCascata.tentarLigarDuasVezes}
                  onChange={(v) => setConfigCascata({ tentarLigarDuasVezes: v })}
                  rotulo="Tentar ligar 2 vezes"
                />
              </div>
            </div>
          </div>
        </Card>
        <div className="flex justify-center py-1"><ChevronDown size={18} className="text-text-muted" /></div>

        <Card>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-warning-soft flex items-center justify-center shrink-0">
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

      <Card className="mt-5">
        <p className="font-medium text-text text-sm">Sensibilidade do agente</p>
        <Slider
          valor={indiceSens}
          onChange={(v) => setConfigCascata({ sensibilidade: niveisSensibilidade[v].valor })}
          min={0}
          max={2}
        />
        <div className="flex justify-between text-xs text-text-muted">
          {niveisSensibilidade.map((n) => (
            <span key={n.valor} className={n.valor === configCascata.sensibilidade ? 'text-primary font-semibold' : ''}>
              {n.rotulo}
            </span>
          ))}
        </div>
        <p className="text-xs text-text-muted mt-2">{niveisSensibilidade[indiceSens].texto}</p>
      </Card>

      <Card className="mt-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-text text-sm">Horários silenciosos</p>
            <p className="text-xs text-text-muted">Opcional. Não vale se você estiver fora de casa.</p>
          </div>
          <Toggle
            ligado={configCascata.horarioSilencioso.ativo}
            onChange={(v) => setConfigCascata({ horarioSilencioso: { ...configCascata.horarioSilencioso, ativo: v } })}
            rotulo="Horários silenciosos"
          />
        </div>
        {configCascata.horarioSilencioso.ativo && (
          <div className="flex items-center gap-2 mt-3">
            <Select
              value={configCascata.horarioSilencioso.inicio}
              onChange={(e) => setConfigCascata({ horarioSilencioso: { ...configCascata.horarioSilencioso, inicio: e.target.value } })}
            >
              {['21:00', '22:00', '23:00', '00:00'].map((h) => <option key={h}>{h}</option>)}
            </Select>
            <span className="text-text-muted text-sm">até</span>
            <Select
              value={configCascata.horarioSilencioso.fim}
              onChange={(e) => setConfigCascata({ horarioSilencioso: { ...configCascata.horarioSilencioso, fim: e.target.value } })}
            >
              {['05:00', '06:00', '07:00', '08:00'].map((h) => <option key={h}>{h}</option>)}
            </Select>
          </div>
        )}
      </Card>

      <div className="mt-auto pt-6">
        <Button tamanho="lg" className="w-full" onClick={() => navigate('/onboarding/palavra')}>
          Continuar
        </Button>
      </div>
    </div>
  )
}
