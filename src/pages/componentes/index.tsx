import { useState } from 'react'
import { Heart, ShieldCheck } from 'lucide-react'
import { Header } from '../../components/Header'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Avatar } from '../../components/Avatar'
import { EmptyState } from '../../components/EmptyState'
import { BottomSheet } from '../../components/BottomSheet'
import { RiskIndicator } from '../../components/RiskIndicator'
import { ProgressSteps } from '../../components/ProgressSteps'
import { Logo } from '../../components/Logo'
import { Checkbox, Input, Select, Slider, TextArea, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="font-title font-bold text-text mb-3">{titulo}</h2>
      {children}
    </section>
  )
}

export default function Componentes() {
  const toast = useToast()
  const [toggle, setToggle] = useState(true)
  const [check, setCheck] = useState(false)
  const [slider, setSlider] = useState(50)
  const [sheet, setSheet] = useState(false)
  const { statusAgente, setStatusAgente, estadoRotina, setEstadoRotina } = useStore()

  return (
    <div className="pb-24">
      <Header titulo="Componentes" voltar />
      <div className="px-4">
        <Secao titulo="Logo">
          <Logo />
        </Secao>

        <Secao titulo="Botões">
          <div className="flex flex-wrap gap-2">
            <Button>Primário</Button>
            <Button variante="secondary">Secundário</Button>
            <Button variante="ghost">Fantasma</Button>
            <Button variante="warning">Aviso</Button>
            <Button variante="danger">Perigo</Button>
            <Button carregando>Carregando</Button>
          </div>
          <div className="flex gap-2 mt-3">
            <Button tamanho="sm">Pequeno</Button>
            <Button tamanho="lg" className="flex-1">Grande</Button>
          </div>
        </Secao>

        <Secao titulo="Cards">
          <div className="space-y-3">
            <Card>Card padrão</Card>
            <Card variante="highlight">Card destaque (primary-soft)</Card>
            <Card variante="alert">Card alerta (warning-soft)</Card>
          </div>
        </Secao>

        <Secao titulo="Badges">
          <div className="flex flex-wrap gap-2">
            <Badge cor="primary">Assalto</Badge>
            <Badge cor="secondary">Acidente</Badge>
            <Badge cor="warning">Pouca iluminação</Badge>
            <Badge cor="danger">Emergência</Badge>
            <Badge>Furto</Badge>
          </div>
        </Secao>

        <Secao titulo="Formulário">
          <div className="space-y-4">
            <Input rotulo="Nome" placeholder="Seu nome" />
            <TextArea rotulo="Observação" placeholder="Escreva algo..." />
            <Select rotulo="Relação">
              <option>Mãe</option>
              <option>Pai</option>
              <option>Amigo(a)</option>
            </Select>
            <div className="flex items-center gap-3">
              <Toggle ligado={toggle} onChange={setToggle} rotulo="Exemplo" />
              <span className="text-sm text-text">Interruptor {toggle ? 'ligado' : 'desligado'}</span>
            </div>
            <Slider rotulo="Sensibilidade" valor={slider} onChange={setSlider} />
            <Checkbox marcado={check} onChange={setCheck}>Aceito os termos</Checkbox>
          </div>
        </Secao>

        <Secao titulo="Avatar e risco">
          <div className="flex items-center gap-3">
            <Avatar nome="Ana Ferreira" />
            <Avatar nome="Lucas Andrade" tamanho={48} />
            <RiskIndicator nivel="baixo" />
            <RiskIndicator nivel="medio" />
            <RiskIndicator nivel="alto" />
          </div>
        </Secao>

        <Secao titulo="Progresso (3 de 9)">
          <ProgressSteps total={9} atual={3} />
        </Secao>

        <Secao titulo="Estado vazio / Toast / Sheet">
          <div className="flex flex-wrap gap-2">
            <Button variante="secondary" onClick={() => toast('Check-in registrado 💚')}>Mostrar toast</Button>
            <Button variante="secondary" onClick={() => setSheet(true)}>Abrir sheet</Button>
          </div>
          <EmptyState icone={Heart} titulo="Nada por aqui" texto="Quando houver algo, aparece aqui." />
        </Secao>

        <Secao titulo="Estados do agente (teste)">
          <div className="space-y-3">
            <div className="flex gap-2 flex-wrap">
              {(['aprendendo', 'ativo', 'pausado'] as const).map((s) => (
                <Button key={s} tamanho="sm" variante={statusAgente === s ? 'primary' : 'secondary'} onClick={() => setStatusAgente(s)}>
                  {s}
                </Button>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['normal', 'desvio', 'alerta'] as const).map((e) => (
                <Button key={e} tamanho="sm" variante={estadoRotina === e ? 'warning' : 'secondary'} onClick={() => setEstadoRotina(e)}>
                  {e}
                </Button>
              ))}
            </div>
            <p className="text-xs text-text-muted flex items-center gap-1">
              <ShieldCheck size={14} /> Use estes botões para testar o card de status da tela Início.
            </p>
          </div>
        </Secao>
      </div>

      <BottomSheet aberto={sheet} aoFechar={() => setSheet(false)} titulo="Exemplo de painel">
        <p className="text-sm text-text-muted">Este painel sobe de baixo e é usado para autorizações, filtros e ações rápidas.</p>
        <Button className="w-full mt-4" onClick={() => setSheet(false)}>Entendi</Button>
      </BottomSheet>
    </div>
  )
}
