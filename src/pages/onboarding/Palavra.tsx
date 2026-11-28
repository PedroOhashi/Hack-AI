import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Drama, KeyRound, Volume2 } from 'lucide-react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Input, Select } from '../../components/Form'
import { useStore } from '../../store/useStore'

const personas = [
  ['mae', 'Mãe'], ['pai', 'Pai'], ['irma', 'Irmã'], ['amiga', 'Amiga'], ['parceiro', 'Parceiro(a)'],
]
const sugestoesFrase = ['Esqueci a chave do portão', 'O bolo já saiu do forno', 'Avisa a tia que chego tarde']

export default function Palavra() {
  const navigate = useNavigate()
  const { palavraSeguranca, palavraCoacao, setPalavras, configDisfarce, setConfigDisfarce } = useStore()
  const [seguranca, setSeguranca] = useState(palavraSeguranca)
  const [confirma, setConfirma] = useState(palavraSeguranca)
  const [coacao, setCoacao] = useState(palavraCoacao)
  const [erro, setErro] = useState('')

  const ouvirExemplo = () => {
    const fala = new SpeechSynthesisUtterance('Oi, filha! Tudo bem? Onde você está?')
    fala.lang = 'pt-BR'
    speechSynthesis.speak(fala)
  }

  const continuar = () => {
    if (!seguranca.trim()) return setErro('Escolha uma palavra de segurança')
    if (seguranca.trim() !== confirma.trim()) return setErro('A confirmação não confere')
    if (coacao.trim() && coacao.trim() === seguranca.trim())
      return setErro('As duas palavras precisam ser diferentes')
    setPalavras(seguranca.trim(), coacao.trim())
    navigate('/onboarding/concluido')
  }

  return (
    <div className="flex-1 flex flex-col px-6 pt-2 pb-8">
      <h1 className="font-title font-bold text-2xl text-text">Palavra de segurança</h1>
      <p className="text-text-muted text-sm mt-1">
        Quando a IA ligar, ela vai pedir essa palavra para confirmar que é você e que está tudo bem.
      </p>

      <div className="mt-5 space-y-4">
        <Input
          rotulo="Palavra de segurança"
          placeholder="Ex.: jabuticaba"
          value={seguranca}
          onChange={(e) => setSeguranca(e.target.value)}
        />
        <Input
          rotulo="Confirme a palavra"
          placeholder="Repita a palavra"
          value={confirma}
          onChange={(e) => setConfirma(e.target.value)}
        />
        <p className="text-xs text-text-muted">Escolha algo fácil de lembrar e difícil de adivinhar.</p>

        <Input
          rotulo="Palavra de coação (opcional)"
          placeholder="Ex.: brigadeiro"
          value={coacao}
          onChange={(e) => setCoacao(e.target.value)}
        />
        <p className="text-xs text-text-muted leading-relaxed">
          Se você estiver sendo forçado(a) a dizer que está bem, use esta palavra. Vou parecer
          encerrar o alerta, mas avisarei seus contatos em silêncio.
        </p>
        {erro && <p className="text-sm text-danger">{erro}</p>}
      </div>

      <Card variante="highlight" className="mt-5">
        <div className="flex items-start gap-3">
          <Drama size={20} className="text-primary mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-medium text-text text-sm">Modo disfarce do chat</p>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              Se você estiver em perigo e não puder falar abertamente, finja que está ligando para
              alguém de confiança. Eu vou entender e responder como essa pessoa, com a voz dela.
            </p>
            <div className="space-y-4 mt-4">
              <Select
                rotulo="Quem devo imitar?"
                value={configDisfarce.persona}
                onChange={(e) => {
                  const p = e.target.value
                  setConfigDisfarce({
                    persona: p,
                    voz: p === 'pai' || p === 'parceiro' ? 'masculina' : 'feminina',
                  })
                }}
              >
                {personas.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
              </Select>
              <Input
                rotulo="Como você chama essa pessoa?"
                placeholder='Ex.: "mãe", "mainha", "Dona Fátima"'
                value={configDisfarce.nomeChamada}
                onChange={(e) => setConfigDisfarce({ nomeChamada: e.target.value })}
              />
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Select
                    rotulo="Voz"
                    value={configDisfarce.voz}
                    onChange={(e) => setConfigDisfarce({ voz: e.target.value as 'feminina' | 'masculina' })}
                  >
                    <option value="feminina">Feminina</option>
                    <option value="masculina">Masculina</option>
                  </Select>
                </div>
                <Button variante="secondary" tamanho="sm" onClick={ouvirExemplo}>
                  <Volume2 size={15} /> Ouvir exemplo
                </Button>
              </div>
              <Select
                rotulo="Frase de socorro disfarçada (opcional)"
                value={configDisfarce.fraseGatilho}
                onChange={(e) => setConfigDisfarce({ fraseGatilho: e.target.value })}
              >
                <option value="">Nenhuma</option>
                {sugestoesFrase.map((f) => <option key={f} value={f}>"{f}"</option>)}
              </Select>
              <p className="text-[11px] text-text-muted">
                Se você disser essa frase durante o disfarce, aciono a cascata em silêncio.
              </p>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-auto pt-6">
        <Button tamanho="lg" className="w-full" onClick={continuar}>
          <KeyRound size={18} /> Continuar
        </Button>
      </div>
    </div>
  )
}
