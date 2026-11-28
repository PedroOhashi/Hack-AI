import { CalendarClock, MapPin, Plane } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Select, Slider, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { rotina } from '../../services'
import { useStore } from '../../store/useStore'

const niveis = [
  {
    valor: 'tranquilo', rotulo: 'Tranquilo',
    texto: 'Reage só a mudanças grandes: desvio de rota acima de 1 km, tempo parado em local desconhecido acima de 60 min.',
  },
  {
    valor: 'equilibrado', rotulo: 'Equilibrado',
    texto: 'Meio-termo: desvio acima de 500 m, tempo parado acima de 30 min.',
  },
  {
    valor: 'atento', rotulo: 'Atento',
    texto: 'Reage a mudanças pequenas: desvio acima de 200 m, tempo parado acima de 15 min.',
  },
] as const

export default function SensibilidadePerfil() {
  const toast = useToast()
  const { configCascata, setConfigCascata, avisoForaDaRotina, setAvisoForaDaRotina, modoViagem, setModoViagem } = useStore()
  const indice = niveis.findIndex((n) => n.valor === configCascata.sensibilidade)

  return (
    <div>
      <Header titulo="Sensibilidade e horários" voltar />
      <div className="px-4 pb-8 space-y-4">
        <Card>
          <p className="font-medium text-text text-sm">Sensibilidade do agente</p>
          <Slider
            valor={indice}
            onChange={(v) => setConfigCascata({ sensibilidade: niveis[v].valor })}
            min={0}
            max={2}
          />
          <div className="flex justify-between text-xs text-text-muted">
            {niveis.map((n) => (
              <span key={n.valor} className={n.valor === configCascata.sensibilidade ? 'text-primary font-semibold' : ''}>
                {n.rotulo}
              </span>
            ))}
          </div>
          <p className="text-xs text-text-muted mt-2">{niveis[indice].texto}</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text text-sm">Horários silenciosos</p>
              <p className="text-xs text-text-muted">O agente hesita mais antes de agir nesses horários.</p>
            </div>
            <Toggle
              ligado={configCascata.horarioSilencioso.ativo}
              onChange={(v) => setConfigCascata({ horarioSilencioso: { ...configCascata.horarioSilencioso, ativo: v } })}
              rotulo="Horários silenciosos"
            />
          </div>
          {configCascata.horarioSilencioso.ativo && (
            <div className="flex items-center gap-2 mt-3">
              <Select value={configCascata.horarioSilencioso.inicio} onChange={(e) => setConfigCascata({ horarioSilencioso: { ...configCascata.horarioSilencioso, inicio: e.target.value } })}>
                {['21:00', '22:00', '23:00', '00:00'].map((h) => <option key={h}>{h}</option>)}
              </Select>
              <span className="text-text-muted text-sm">até</span>
              <Select value={configCascata.horarioSilencioso.fim} onChange={(e) => setConfigCascata({ horarioSilencioso: { ...configCascata.horarioSilencioso, fim: e.target.value } })}>
                {['05:00', '06:00', '07:00', '08:00'].map((h) => <option key={h}>{h}</option>)}
              </Select>
            </div>
          )}
        </Card>

        <Card>
          <p className="font-medium text-text text-sm flex items-center gap-2"><MapPin size={15} className="text-primary" /> Locais seguros</p>
          <p className="text-xs text-text-muted mt-0.5 mb-3">Nesses lugares, o agente fica mais tranquilo.</p>
          <div className="space-y-2">
            {rotina.locais.map((l) => (
              <div key={l.id} className="flex items-center gap-2.5 text-sm text-text">
                <span>{l.icone === 'casa' ? '🏠' : l.icone === 'trabalho' ? '💼' : '📍'}</span>
                <span className="flex-1">{l.nome}</span>
                <span className="text-xs text-text-muted">{l.bairro}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm flex items-center gap-2"><CalendarClock size={15} className="text-primary" /> Mudanças planejadas</p>
          <p className="text-xs text-text-muted mt-0.5 mb-2">Avisos de "vou sair da rotina" ativos.</p>
          {avisoForaDaRotina ? (
            <div className="flex items-center justify-between bg-surface-muted/50 rounded-xl px-3 py-2.5">
              <div>
                <p className="text-sm text-text">{avisoForaDaRotina.destino}</p>
                <p className="text-xs text-text-muted">volta às {avisoForaDaRotina.volta}</p>
              </div>
              <button onClick={() => { setAvisoForaDaRotina(null); toast('Aviso cancelado') }} className="text-xs text-danger">Cancelar</button>
            </div>
          ) : (
            <p className="text-xs text-text-muted">Nenhum aviso ativo. Você pode criar um pela tela Início ("Vou sair da rotina").</p>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text text-sm flex items-center gap-2"><Plane size={15} className="text-primary" /> Modo viagem</p>
              <p className="text-xs text-text-muted mt-0.5">
                Rotina pausada: o agente não espera seus padrões de Recife, mas continua monitorando alertas.
              </p>
            </div>
            <Toggle ligado={modoViagem} onChange={(v) => { setModoViagem(v); toast(v ? 'Boa viagem! Modo viagem ativado' : 'Modo viagem desativado') }} rotulo="Modo viagem" />
          </div>
        </Card>
      </div>
    </div>
  )
}
