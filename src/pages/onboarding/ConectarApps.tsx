import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Calendar, Car, Check, CheckCircle2, HeartPulse, Map, MapPin,
  MessageCircle, Navigation, ShieldCheck, Users, X,
} from 'lucide-react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { BottomSheet } from '../../components/BottomSheet'
import { getAppsConectaveis, type AppConectavel } from '../../services'
import { useStore } from '../../store/useStore'
import { useToast } from '../../components/Toast'

const icones: Record<string, typeof MapPin> = {
  MapPin, Map, Navigation, Car, Calendar, MessageCircle, HeartPulse, Users,
}

type Fase = 'autorizar' | 'conectando' | 'analisando'

export default function ConectarApps() {
  const navigate = useNavigate()
  const toast = useToast()
  const { appsConectados, conectarApp, desconectarApp } = useStore()
  const [apps, setApps] = useState<AppConectavel[]>([])
  const [selecionado, setSelecionado] = useState<AppConectavel | null>(null)
  const [fase, setFase] = useState<Fase>('autorizar')
  const [avisoLocalizacao, setAvisoLocalizacao] = useState(false)

  useEffect(() => {
    getAppsConectaveis().then(setApps)
  }, [])

  const pontos = apps
    .filter((a) => appsConectados.includes(a.id))
    .reduce((s, a) => s + a.pontos, 0)

  const textoConhecimento =
    pontos <= 30
      ? 'O agente ainda sabe pouco sobre você'
      : pontos <= 70
        ? 'Bom começo! O agente já entende parte da sua rotina'
        : 'Ótimo! O agente terá uma visão completa da sua rotina'

  const autorizar = () => {
    if (!selecionado) return
    setFase('conectando')
    setTimeout(() => setFase('analisando'), 1500)
    setTimeout(() => {
      conectarApp(selecionado.id)
      setSelecionado(null)
      setFase('autorizar')
      toast(`${selecionado.nome} conectado`)
    }, 3000)
  }

  const avancar = () => {
    if (!appsConectados.includes('localizacao')) {
      setAvisoLocalizacao(true)
      return
    }
    navigate('/onboarding/contatos')
  }

  return (
    <div className="flex-1 flex flex-col px-6 pt-2 pb-8">
      <h1 className="font-title font-bold text-2xl text-text">Conecte seus aplicativos</h1>
      <p className="text-text-muted text-sm mt-1">
        Quanto mais informações você compartilhar, melhor o agente entende sua rotina. Tudo é opcional.
      </p>

      <Card variante="highlight" className="mt-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-text flex items-center gap-1.5">
            <ShieldCheck size={16} className="text-primary" /> Conhecimento do agente
          </span>
          <span className="font-semibold text-primary-dark">{pontos}%</span>
        </div>
        <div className="h-2 rounded-full bg-surface mt-2 overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pontos}%` }} />
        </div>
        <p className="text-xs text-text-muted mt-2">{textoConhecimento}</p>
      </Card>

      <div className="mt-4 space-y-3">
        {apps.map((app) => {
          const Icone = icones[app.icone] ?? MapPin
          const conectado = appsConectados.includes(app.id)
          return (
            <Card key={app.id} variante={conectado ? 'highlight' : 'default'} className="!shadow-card">
              <div className="flex items-start gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${app.cor}18` }}
                >
                  <Icone size={22} style={{ color: app.cor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-text text-sm">{app.nome}</span>
                    {app.recomendado && !conectado && <Badge cor="primary">Recomendado</Badge>}
                  </div>
                  {conectado ? (
                    <>
                      <p className="text-xs text-primary-dark mt-0.5 flex items-center gap-1">
                        <CheckCircle2 size={13} /> Conectado
                      </p>
                      <p className="text-xs text-text-muted mt-1">{app.resumo}</p>
                      <button
                        onClick={() => desconectarApp(app.id)}
                        className="text-xs text-text-muted underline mt-1.5 min-h-[32px]"
                      >
                        Desconectar
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-text-muted mt-0.5">{app.aprende}</p>
                      <Button tamanho="sm" variante="secondary" className="mt-2" onClick={() => { setSelecionado(app); setFase('autorizar') }}>
                        Conectar
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-auto pt-6 space-y-2">
        <Button tamanho="lg" className="w-full" onClick={avancar}>
          Continuar
        </Button>
        <button
          onClick={() => navigate('/onboarding/contatos')}
          className="w-full text-sm text-text-muted py-2 min-h-[44px]"
        >
          Pular por agora
        </button>
      </div>

      <BottomSheet
        aberto={!!selecionado}
        aoFechar={() => fase === 'autorizar' && setSelecionado(null)}
        titulo={fase === 'autorizar' ? 'Autorizar acesso' : selecionado?.nome}
      >
        {selecionado && fase === 'autorizar' && (
          <div>
            <p className="text-sm text-text">
              O <strong>Guardião</strong> quer acessar sua conta do <strong>{selecionado.nome}</strong>
            </p>
            <p className="text-xs font-medium text-text-muted mt-4 mb-1.5">Será acessado:</p>
            <ul className="space-y-1.5">
              {selecionado.acessa.map((a) => (
                <li key={a} className="flex items-center gap-2 text-sm text-text">
                  <Check size={15} className="text-primary shrink-0" /> {a}
                </li>
              ))}
            </ul>
            <p className="text-xs font-medium text-text-muted mt-4 mb-1.5">Não será acessado:</p>
            <ul className="space-y-1.5">
              {selecionado.naoAcessa.map((a) => (
                <li key={a} className="flex items-center gap-2 text-sm text-text-muted">
                  <X size={15} className="text-danger shrink-0" /> {a}
                </li>
              ))}
            </ul>
            <div className="flex gap-3 mt-6">
              <Button variante="ghost" className="flex-1" onClick={() => setSelecionado(null)}>
                Cancelar
              </Button>
              <Button className="flex-1" onClick={autorizar}>
                Autorizar
              </Button>
            </div>
          </div>
        )}
        {selecionado && fase !== 'autorizar' && (
          <div className="py-10 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-full border-4 border-primary-soft border-t-primary animate-spin" />
            <p className="text-sm text-text">
              {fase === 'conectando' ? `Conectando ao ${selecionado.nome}…` : 'Analisando seus dados…'}
            </p>
          </div>
        )}
      </BottomSheet>

      <BottomSheet aberto={avisoLocalizacao} aoFechar={() => setAvisoLocalizacao(false)} titulo="Quase lá!">
        <p className="text-sm text-text-muted leading-relaxed">
          Sem a <strong>localização do celular</strong>, o agente não consegue perceber quando você
          sai da rota ou muda de rotina. É a conexão mais importante para sua segurança.
        </p>
        <div className="flex flex-col gap-2 mt-5">
          <Button
            onClick={() => {
              setAvisoLocalizacao(false)
              const app = apps.find((a) => a.id === 'localizacao')
              if (app) setSelecionado(app)
            }}
          >
            Conectar localização
          </Button>
          <Button variante="ghost" onClick={() => { setAvisoLocalizacao(false); navigate('/onboarding/contatos') }}>
            Avançar mesmo assim
          </Button>
        </div>
      </BottomSheet>
    </div>
  )
}
