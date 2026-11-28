import { useNavigate } from 'react-router-dom'
import { Drama, Play, Trash2 } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input, Select, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

const personas: [string, string][] = [
  ['mae', 'Mãe'], ['pai', 'Pai'], ['irma', 'Irmã'], ['amiga', 'Amiga'], ['parceiro', 'Parceiro'],
]

export default function DisfarcePerfil() {
  const navigate = useNavigate()
  const toast = useToast()
  const { configDisfarce, setConfigDisfarce, limparConversaChat } = useStore()

  return (
    <div>
      <Header titulo="Chat e modo disfarce" voltar />
      <div className="px-4 pb-8 space-y-4">
        <Card>
          <p className="font-medium text-text text-sm flex items-center gap-2"><Drama size={15} className="text-primary" /> Aparência da ligação falsa</p>
          <p className="text-xs text-text-muted mt-0.5 mb-3">
            Nome e voz que aparecem quando o disfarce liga "para você" — para quem olha a tela, parece uma ligação comum.
          </p>
          <div className="space-y-3">
            <Select rotulo="Quem liga" value={configDisfarce.persona} onChange={(e) => {
              const p = e.target.value
              setConfigDisfarce({ persona: p, nomeChamada: personas.find(([v]) => v === p)?.[1] ?? p })
            }}>
              {personas.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </Select>
            <Input
              rotulo="Apelido na tela"
              value={configDisfarce.nomeChamada}
              onChange={(e) => setConfigDisfarce({ nomeChamada: e.target.value })}
            />
            <Select rotulo="Voz do disfarce" value={configDisfarce.voz} onChange={(e) => setConfigDisfarce({ voz: e.target.value as 'feminina' | 'masculina' })}>
              <option value="feminina">Feminina</option>
              <option value="masculina">Masculina</option>
            </Select>
          </div>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm">Frase de socorro</p>
          <p className="text-xs text-text-muted mt-0.5 mb-3">
            Se você disser isso durante a ligação falsa, o disfarce pula direto para a etapa de acionar contatos — em silêncio.
          </p>
          <Input
            value={configDisfarce.fraseGatilho}
            onChange={(e) => setConfigDisfarce({ fraseGatilho: e.target.value })}
            placeholder='Ex.: "pode me mandar aquela receita"'
          />
        </Card>

        <Card>
          <p className="font-medium text-text text-sm mb-2">Como ativar o disfarce</p>
          <ul className="space-y-1.5 text-sm text-text">
            <li>🗣️ O agente percebe "liga como se fosse minha mãe" na conversa</li>
            <li>👆 Segurar o avatar do chat por 2 segundos</li>
            <li>🎙️ 3 toques rápidos no ícone de microfone</li>
          </ul>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-muted/60">
            <span className="text-sm text-text">Detecção automática na conversa</span>
            <Toggle ligado={configDisfarce.deteccaoAuto ?? true} onChange={(v) => setConfigDisfarce({ deteccaoAuto: v })} rotulo="Detecção automática" />
          </div>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm mb-2">Como responder sem parecer estranho</p>
          <p className="text-sm text-text">No teclado da ligação: <strong>1 toque = "sim"</strong>, <strong>2 toques = "não"</strong>.</p>
          <p className="text-xs text-text-muted mt-2">
            Enquanto o disfarce está ativo, um ponto verde aparece no cronômetro da ligação — só você sabe o que significa.
          </p>
        </Card>

        <div className="space-y-2">
          <Button className="w-full" onClick={() => navigate('/chat/disfarce')}>
            <Play size={15} /> Praticar o disfarce
          </Button>
          <Button variante="secondary" className="w-full" onClick={() => { limparConversaChat(); toast('Histórico do chat apagado') }}>
            <Trash2 size={15} /> Apagar histórico do chat
          </Button>
        </div>
      </div>
    </div>
  )
}
