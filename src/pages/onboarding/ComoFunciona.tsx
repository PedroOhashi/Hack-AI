import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, PhoneCall, Siren, Sparkles, HeartHandshake } from 'lucide-react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'

const cards = [
  {
    icone: Sparkles,
    titulo: 'Um agente que aprende com você',
    texto: 'Conecte seus apps: a IA entende seus horários, rotas e lugares de costume.',
  },
  {
    icone: HeartHandshake,
    titulo: 'Uma rede que cuida de todos',
    texto: 'Veja e reporte locais perigosos com outras pessoas da sua região.',
  },
  {
    icone: Siren,
    titulo: 'Ação quando você mais precisa',
    texto: 'Se algo mudar bruscamente, eu te aviso, te ligo e, se você não responder, aciono quem você confia.',
    cascata: true,
  },
]

export default function ComoFunciona() {
  const navigate = useNavigate()
  const [indice, setIndice] = useState(0)
  const card = cards[indice]

  return (
    <div className="flex-1 flex flex-col px-6 pt-4 pb-8">
      <h1 className="font-title font-bold text-2xl text-text text-center">Como o Guardião te protege</h1>

      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={indice}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 && indice < cards.length - 1) setIndice(indice + 1)
              if (info.offset.x > 60 && indice > 0) setIndice(indice - 1)
            }}
          >
            <Card variante="highlight" className="py-8 px-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-surface flex items-center justify-center">
                <card.icone size={30} className="text-primary" />
              </div>
              <h2 className="font-title font-bold text-xl text-text mt-4">{card.titulo}</h2>
              <p className="text-text-muted mt-2 leading-relaxed">{card.texto}</p>

              {card.cascata && (
                <div className="mt-6 space-y-2 text-left">
                  {[
                    { icone: Bell, texto: 'Notificação' },
                    { icone: PhoneCall, texto: 'Ligação da IA' },
                    { icone: Siren, texto: 'Contatos e emergência' },
                  ].map((etapa, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-surface flex items-center justify-center shrink-0">
                        <etapa.icone size={18} className="text-primary" />
                      </div>
                      <span className="text-sm font-medium text-text">{etapa.texto}</span>
                      {i < 2 && <span className="text-text-muted text-xs">→</span>}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-center gap-2 mt-6">
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndice(i)}
              aria-label={`Card ${i + 1}`}
              className={`h-2 rounded-full transition-all duration-200 ${i === indice ? 'w-6 bg-primary' : 'w-2 bg-surface-muted'}`}
            />
          ))}
        </div>
      </div>

      {indice === cards.length - 1 ? (
        <Button tamanho="lg" className="w-full" onClick={() => navigate('/onboarding/privacidade')}>
          Entendi, continuar
        </Button>
      ) : (
        <Button tamanho="lg" className="w-full" variante="secondary" onClick={() => setIndice(indice + 1)}>
          Próximo
        </Button>
      )}
    </div>
  )
}
