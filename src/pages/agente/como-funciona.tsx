import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bell, Brain, Calendar, Car, ChevronDown, Eye, HeartPulse, Lock, MapPin, MessageCircle,
  PhoneCall, Plug, ShieldCheck, Siren, Sparkles, Trash2, Zap,
} from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'

function Secao({ numero, titulo, children }: { numero: number; titulo: string; children: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4 }}
      className="space-y-3"
    >
      <h2 className="font-title font-bold text-lg text-text flex items-center gap-2">
        <span className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0">{numero}</span>
        {titulo}
      </h2>
      {children}
    </motion.section>
  )
}

const sinais = [
  'Saiu muito da rota habitual sem avisar',
  'Ficou parado por muito tempo em local desconhecido, em horário incomum',
  'Não chegou a um compromisso da agenda e o celular está longe do local',
  'Celular sem movimento e sem uso por muito tempo fora de casa',
  'Viagem de Uber/99 com desvio grande do trajeto previsto',
  'Smartwatch detectou queda ou batimentos muito alterados',
  'Entrou em uma área com muitos relatos recentes, à noite',
  'Está passando por um trecho escuro ou perto de um alerta ativo de assalto',
  'Saiu do raio de uma sessão "Estamos juntos" e não respondeu aos amigos',
  'No chat, ativou o modo disfarce ou usou a frase de socorro disfarçada',
]

export default function ComoFunciona() {
  const navigate = useNavigate()

  return (
    <div className="pb-6">
      <Header titulo="Como o agente funciona" voltar />
      <div className="px-4 space-y-8 pb-4">
        <Secao numero={1} titulo="Você conecta, o agente aprende">
          <div className="flex justify-center gap-4 py-2">
            {[MapPin, Calendar, Car, MessageCircle, HeartPulse].map((I, i) => (
              <motion.div key={i} initial={{ y: 8, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.08 }} className="w-11 h-11 rounded-xl bg-surface shadow-card flex items-center justify-center">
                <I size={20} className="text-primary" />
              </motion.div>
            ))}
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center">
              <Brain size={20} className="text-white" />
            </motion.div>
          </div>
          <p className="text-sm text-text-muted leading-relaxed">
            Você escolhe quais apps conectar; cada um dá uma peça da rotina: localização → onde você
            está; Agenda → onde deveria estar; Uber/Waze → como se desloca; WhatsApp → como avisar
            quem você ama.
          </p>
        </Secao>

        <Secao numero={2} titulo='O agente cria seu "padrão normal"'>
          <Card variante="highlight">
            <div className="flex gap-1">
              {[5, 8, 6, 9, 7, 4, 8].map((v, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full rounded-t bg-primary/60" style={{ height: v * 6 }} />
                  <span className="text-[9px] text-text-muted">{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'][i]}</span>
                </div>
              ))}
            </div>
          </Card>
          <p className="text-sm text-text-muted leading-relaxed">
            Durante o período de aprendizado (7 dias), o agente observa horários, lugares e trajetos
            e cria um modelo do que é normal <strong>para você</strong>.
          </p>
        </Secao>

        <Secao numero={3} titulo="Monitoramento contínuo em segundo plano">
          <div className="flex justify-center py-2">
            <div className="w-24 h-44 rounded-3xl border-4 border-text bg-surface relative">
              <div className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-primary-soft flex items-center justify-center">
                <ShieldCheck size={14} className="text-primary" />
              </div>
            </div>
          </div>
          <p className="text-sm text-text-muted leading-relaxed">
            O agente compara o que está acontecendo agora com o seu padrão, de forma leve, sem gastar
            muita bateria.
          </p>
        </Secao>

        <Secao numero={4} titulo='O que é uma "mudança brusca"?'>
          <div className="space-y-2">
            {sinais.map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}>
                <Card className="!p-3 flex items-center gap-2.5">
                  <Zap size={14} className="text-warning shrink-0" />
                  <p className="text-xs text-text">{s}</p>
                </Card>
              </motion.div>
            ))}
          </div>
          <p className="text-sm text-text-muted leading-relaxed">
            O agente combina vários sinais para dar uma <strong>pontuação de risco</strong> e só age
            quando ela passa de um limite — que depende da sensibilidade que você escolheu.
          </p>
        </Secao>

        <Secao numero={5} titulo="A cascata de segurança">
          <div className="space-y-0">
            {[
              { icone: Bell, titulo: 'Notificação', texto: '"Está tudo bem?" Se responder "Estou bem", encerra.' },
              { icone: PhoneCall, titulo: 'Ligação da IA', texto: 'Uma voz de IA liga e pede a palavra de segurança. A palavra correta encerra; a palavra de coação encerra em aparência, mas avisa os contatos em silêncio.' },
              { icone: Siren, titulo: 'Acionamento', texto: 'Localização em tempo real para os contatos (WhatsApp/SMS/ligação) e, se configurado, aciono a emergência (190/192/193).' },
            ].map((e, i) => (
              <div key={i}>
                <Card className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-soft flex items-center justify-center shrink-0">
                    <e.icone size={18} className="text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-text text-sm">{i + 1}. {e.titulo}</p>
                    <p className="text-xs text-text-muted mt-0.5 leading-relaxed">{e.texto}</p>
                  </div>
                </Card>
                {i < 2 && <div className="flex justify-center py-1"><ChevronDown size={18} className="text-text-muted" /></div>}
              </div>
            ))}
          </div>
          <Button className="w-full" onClick={() => navigate('/cascata')}>Ver simulação</Button>
        </Secao>

        <Secao numero={6} titulo="Evitando alarmes falsos">
          <ul className="text-sm text-text-muted space-y-2">
            {[
              'Período de aprendizado de 7 dias',
              'Botão "Vou sair da rotina" para avisar mudanças planejadas',
              'Modo viagem e pausa',
              '"Isso era normal": o agente aprende com o seu feedback',
              'Locais seguros, onde o agente fica menos sensível',
            ].map((t) => (
              <li key={t} className="flex gap-2"><Sparkles size={14} className="text-primary shrink-0 mt-0.5" /> {t}</li>
            ))}
          </ul>
        </Secao>

        <Secao numero={7} titulo="Sua privacidade">
          <ul className="text-sm text-text-muted space-y-2">
            {[
              [Plug, 'Você escolhe o que conectar e pode desconectar a qualquer momento'],
              [Eye, 'Você vê tudo o que o agente aprendeu (aba Fontes)'],
              [Lock, 'Dados criptografados e usados apenas para sua segurança'],
              [Trash2, 'Apagar tudo com um toque'],
            ].map(([Icone, t]) => {
              const I = Icone as typeof Plug
              return (
                <li key={t as string} className="flex gap-2 items-center">
                  <I size={14} className="text-primary shrink-0" /> {t as string}
                </li>
              )
            })}
          </ul>
        </Secao>

        <div className="flex gap-2 pt-2">
          <Button variante="secondary" className="flex-1" onClick={() => navigate('/agente')}>
            Ver o que o agente aprendeu
          </Button>
          <Button className="flex-1" onClick={() => navigate('/cascata')}>
            Testar a cascata
          </Button>
        </div>
      </div>
    </div>
  )
}
