import { Heart } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Logo } from '../../components/Logo'

export default function SobrePerfil() {
  return (
    <div>
      <Header titulo="Sobre o Guardião" voltar />
      <div className="px-4 pb-8 space-y-4">
        <div className="flex flex-col items-center gap-3 py-4">
          <Logo tamanho={64} />
          <p className="font-title font-bold text-xl text-text">Guardião</p>
          <p className="text-xs text-text-muted">v0.9 — protótipo de demonstração</p>
        </div>
        <Card>
          <p className="text-sm text-text leading-relaxed">
            O Guardião é um agente de segurança pessoal que aprende sua rotina e nota quando algo foge
            do padrão — um desvio de rota, uma parada incomum, um horário estranho. Ele verifica com
            você antes de qualquer coisa e, só se precisar, aciona quem se importa com você.
          </p>
        </Card>
        <Card>
          <p className="text-sm text-text leading-relaxed">
            Feito para quem volta para casa à noite, para quem cuida e para quem é cuidado. Uma rede de
            cuidado formada por pessoas, não por câmeras.
          </p>
        </Card>
        <p className="text-center text-xs text-text-muted flex items-center justify-center gap-1">
          Protótipo feito com <Heart size={11} className="text-danger" /> no Hack-AI
        </p>
      </div>
    </div>
  )
}
