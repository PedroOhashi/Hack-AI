import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, MessageCircleQuestion } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'

const faq = [
  { p: 'O Guardião me observa o tempo todo?', r: 'O agente acompanha padrões (rotas, horários, velocidade), não o conteúdo do seu celular. Ele só "olha" para sinais de segurança e você pode pausar a proteção quando quiser.' },
  { p: 'A cascata aciona meus contatos por engano?', r: 'A cascata tem 3 etapas e duas verificações com você antes de avisar alguém. Falso positivo vira aprendizado: o agente ajusta a sensibilidade do seu perfil.' },
  { p: 'O que é a palavra de coação?', r: 'Uma palavra que, dita durante a verificação, faz o agente parecer encerrar o alerta enquanto avisa seus contatos em silêncio. Use se estiver sendo forçada a dizer que está bem.' },
  { p: 'Quem vê minha localização?', r: 'Só quem você autorizar, nos modos que escolher (sempre, por período ou durante trajetos). Em emergência, seus contatos de segurança recebem a localização em tempo real.' },
  { p: 'O modo disfarce é uma ligação de verdade?', r: 'É uma simulação de ligação com roteiro adaptativo e voz, pensada para não levantar suspeitas. Você responde pelo teclado (1 = sim, 2 = não) sem falar com o agente.' },
  { p: 'Meus dados são vendidos ou compartilhados?', r: 'Não. Nesta demonstração tudo fica no aparelho. Na versão real, os dados ficam criptografados e você controla retenção e exclusão pela aba Privacidade.' },
  { p: 'Como funciona o "Estamos juntos"?', r: 'Você cria uma sessão com raio (100–500 m) e convida amigos. Se alguém sair do raio, o grupo é avisado e a pessoa recebe uma pergunta. Sem resposta, a cascata pode ser iniciada.' },
  { p: 'O que acontece se eu ficar sem internet?', r: 'O agente continua monitorando localmente. Ao reconectar, ele sincroniza. Alertas de contatos usam SMS como alternativa quando não há dados.' },
]

export default function AjudaPerfil() {
  const navigate = useNavigate()
  const [aberta, setAberta] = useState<number | null>(0)

  return (
    <div>
      <Header titulo="Ajuda" voltar />
      <div className="px-4 pb-8 space-y-4">
        <Button className="w-full" onClick={() => navigate('/agente/como-funciona')}>
          <MessageCircleQuestion size={15} /> Como o Guardião funciona
        </Button>
        <div className="space-y-2">
          {faq.map((f, i) => (
            <Card key={i} className="!p-0 overflow-hidden">
              <button onClick={() => setAberta(aberta === i ? null : i)} className="w-full flex items-center gap-3 px-4 py-3 text-left">
                <span className="flex-1 text-sm font-medium text-text">{f.p}</span>
                <ChevronDown size={15} className={`text-text-muted shrink-0 transition-transform ${aberta === i ? 'rotate-180' : ''}`} />
              </button>
              {aberta === i && <p className="px-4 pb-3.5 text-sm text-text-muted">{f.r}</p>}
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
