import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell, Brain, Car, Check, ChevronRight, Dumbbell, GraduationCap, HeartPulse, HelpCircle,
  Home, MapPin, Pause, Phone, PhoneCall, Play, Plane, ShieldCheck, Siren, Sparkles, X,
} from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { MiniMapa } from '../../components/MiniMapa'
import { RiskIndicator } from '../../components/RiskIndicator'
import { Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import { rotina, type AlertaPassado, type AppConectavel, type Rota } from '../../services'
import { haQuanto } from '../../utils'
import appsJson from '../../data/apps-conectaveis.json'
import alertasJson from '../../data/alertas.json'
import rotasJson from '../../data/rotas.json'

const rotasData = rotasJson as Rota[]

const abas = ['Rotina', 'Lugares', 'Rotas', 'Fontes', 'Histórico'] as const
const diasSemana = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']
const rotuloDia = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

const iconeLocal: Record<string, typeof Home> = {
  casa: Home, trabalho: Car, academia: Dumbbell, faculdade: GraduationCap,
}
const fonteDoLocal: Record<string, string> = {
  casa: 'Localização + Waze', trabalho: 'Google Agenda', academia: 'Localização', faculdade: 'Google Agenda',
}
const iconesFonte: Record<string, typeof MapPin> = {
  Localização: MapPin, 'Google Agenda': Bell, 'Localização + Waze': MapPin, Uber: Car,
}

const sensibilidades = [
  ['tranquilo', 'Tranquilo'], ['equilibrado', 'Equilibrado'], ['atento', 'Atento'],
] as const

export default function Agente() {
  const navigate = useNavigate()
  const toast = useToast()
  const {
    statusAgente, appsConectados, fontesPausadas, toggleFontePausada, desconectarApp,
    conectarApp, modoViagem, setModoViagem, pausarAgenteAte, configCascata, setConfigCascata,
    eventosAgente, usuario,
  } = useStore()

  const [aba, setAba] = useState<(typeof abas)[number]>('Rotina')
  const [diaSel, setDiaSel] = useState(diasSemana[new Date().getDay()])
  const [pausarAberto, setPausarAberto] = useState(false)
  const [blocoSel, setBlocoSel] = useState<{ texto: string; local: string } | null>(null)
  const [conectarAppSel, setConectarAppSel] = useState<AppConectavel | null>(null)
  const [faseConexao, setFaseConexao] = useState<'autorizar' | 'carregando'>('autorizar')
  const [filtroHistorico, setFiltroHistorico] = useState('todos')
  const [verDados, setVerDados] = useState<string | null>(null)

  const pontos = (appsJson as AppConectavel[])
    .filter((a) => appsConectados.includes(a.id))
    .reduce((s, a) => s + a.pontos, 0)

  const agenda = rotina.semana.find((d) => d.dia === diaSel)?.agenda ?? []

  const historico = useMemo(() => {
    const base = (alertasJson as AlertaPassado[]).map((a) => ({
      id: a.id, motivo: a.titulo, dataHora: a.dataHora,
      etapaAlcancada: a.etapaAlcancada as 0 | 1 | 2 | 3, resolucao: a.detalhe,
      silencioso: false, disfarce: false,
    }))
    const novos = eventosAgente.map((e) => ({ ...e }))
    const todos = [...novos, ...base].sort((a, b) => +new Date(b.dataHora) - +new Date(a.dataHora))
    if (filtroHistorico === 'todos') return todos
    if (filtroHistorico === 'notificacao') return todos.filter((e) => e.etapaAlcancada === 1)
    if (filtroHistorico === 'ligacao') return todos.filter((e) => e.etapaAlcancada === 2)
    return todos.filter((e) => e.etapaAlcancada === 3)
  }, [eventosAgente, filtroHistorico])

  const statusTexto =
    statusAgente === 'ativo' ? 'Ativo' :
    statusAgente === 'aprendendo' ? 'Aprendendo (dia 3 de 7)' :
    statusAgente === 'viagem' ? 'Modo viagem' : 'Pausado'

  const fontes: { id: string; nome: string; dados: string; uso: string }[] = [
    { id: 'localizacao', nome: 'Localização', dados: '1.240 pontos de localização nos últimos 7 dias', uso: 'detectar lugares e rotas' },
    { id: 'agenda', nome: 'Google Agenda', dados: '8 compromissos recorrentes', uso: 'saber onde você deveria estar' },
    { id: 'uber', nome: 'Uber/99', dados: '42 viagens', uso: 'destinos frequentes e viagens em andamento' },
    { id: 'waze', nome: 'Waze/Google Maps', dados: '3 rotas favoritas', uso: 'rotas habituais e tempo de trajeto' },
    { id: 'whatsapp', nome: 'WhatsApp', dados: '', uso: 'enviar alertas e localização aos seus contatos e saber se você está ativo no celular' },
    { id: 'saude', nome: 'Smartwatch', dados: '', uso: 'detectar quedas e batimentos fora do normal' },
  ]

  const pausar = (min?: number) => {
    const ate = min === undefined ? null : new Date(Date.now() + min * 60000).toISOString()
    pausarAgenteAte(ate)
    setPausarAberto(false)
    toast(min ? `Agente pausado por ${min >= 60 ? `${min / 60}h` : `${min} min`}` : 'Agente pausado até você reativar')
  }

  return (
    <div className="pb-6">
      <Header titulo="Agente" voltar />
      <div className="px-4 space-y-4">
        {/* Cabeçalho de status */}
        <Card variante="highlight">
          <div className="flex items-center gap-3">
            <motion.div
              animate={statusAgente === 'ativo' ? { scale: [1, 1.08, 1] } : {}}
              transition={{ duration: 2.2, repeat: Infinity }}
              className="w-12 h-12 rounded-full bg-surface flex items-center justify-center shrink-0"
            >
              <ShieldCheck size={24} className="text-primary" />
            </motion.div>
            <div className="flex-1">
              <p className="font-title font-bold text-lg text-text">{statusTexto}</p>
              <p className="text-xs text-text-muted">Monitorando com dados de {appsConectados.length || 5} apps · Última análise há 1 min</p>
            </div>
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-text-muted mb-1">
              <span>Conhecimento sobre sua rotina</span><span className="font-semibold text-primary-dark">{pontos || 78}%</span>
            </div>
            <div className="h-2 rounded-full bg-surface overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${pontos || 78}%` }} />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button tamanho="sm" variante="secondary" onClick={() => setPausarAberto(true)}>
              <Pause size={14} /> Pausar
            </Button>
            <Button
              tamanho="sm"
              variante={modoViagem ? 'primary' : 'secondary'}
              onClick={() => { setModoViagem(!modoViagem); toast(modoViagem ? 'Modo viagem desativado' : 'Modo viagem ativado — rotas novas não geram alertas') }}
            >
              <Plane size={14} /> Modo viagem
            </Button>
          </div>
        </Card>

        {/* Abas */}
        <div className="flex gap-1.5 overflow-x-auto -mx-4 px-4">
          {abas.map((a) => (
            <button key={a} onClick={() => setAba(a)} className={`px-3.5 py-2 rounded-full text-xs font-medium shrink-0 min-h-[36px] ${aba === a ? 'bg-primary text-white' : 'bg-surface text-text-muted'}`}>
              {a}
            </button>
          ))}
        </div>

        {/* Aba Rotina */}
        {aba === 'Rotina' && (
          <div className="space-y-3">
            <div className="flex gap-1.5 justify-between">
              {diasSemana.map((d, i) => (
                <button
                  key={d}
                  onClick={() => setDiaSel(d)}
                  className={`w-10 h-10 rounded-full text-sm font-medium ${diaSel === d ? 'bg-primary text-white' : 'bg-surface text-text-muted'}`}
                >
                  {rotuloDia[i]}
                </button>
              ))}
            </div>
            <div className="relative pl-6">
              <div className="absolute left-2 top-1 bottom-1 w-0.5 bg-primary-soft rounded" />
              {agenda.map((b, i) => {
                const local = rotina.locais.find((l) => l.id === b.local)
                const Icone = iconeLocal[b.local] ?? MapPin
                const fonte = fonteDoLocal[b.local] ?? 'Localização'
                const texto = `${b.de ?? '…'}${b.de && b.ate ? '–' : ''}${b.ate ?? ''} · ${local?.nome}${local ? ` · ${local.bairro}` : ''}`
                return (
                  <button
                    key={i}
                    onClick={() => setBlocoSel({ texto, local: b.local })}
                    className="relative w-full text-left mb-3 bg-surface rounded-xl shadow-card p-3"
                  >
                    <span className="absolute -left-[19px] top-4 w-3 h-3 rounded-full bg-primary border-2 border-surface" />
                    <div className="flex items-center gap-2">
                      <Icone size={15} className="text-primary shrink-0" />
                      <p className="text-sm font-medium text-text">{texto}</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 ml-6">
                      <span className="text-[11px] text-text-muted">Acontece {8 + (i % 3)} de cada 10 semanas</span>
                      <Badge cor="neutral" className="!text-[10px]">{fonte}</Badge>
                    </div>
                  </button>
                )
              })}
            </div>
            <Card>
              <p className="font-medium text-text text-sm mb-2">Compromissos de hoje</p>
              <div className="flex items-center gap-2 text-sm text-text">
                <Bell size={14} className="text-secondary" /> 15:00 · Dentista · Espinheiro
                <Badge cor="secondary" className="ml-auto">O agente espera que você esteja aqui</Badge>
              </div>
            </Card>
          </div>
        )}

        {/* Aba Lugares */}
        {aba === 'Lugares' && (
          <div className="space-y-3">
            <MiniMapa pontos={rotina.locais.map((l) => [l.lat, l.lng] as [number, number])} altura={160} />
            {rotina.locais.map((l) => {
              const Icone = iconeLocal[l.id] ?? MapPin
              return (
                <Card key={l.id} className="!p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary-soft flex items-center justify-center shrink-0">
                    <Icone size={17} className="text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text">{l.nome} · {l.bairro}</p>
                    <p className="text-xs text-text-muted">{l.id === 'casa' ? '7x por semana' : l.id === 'trabalho' ? '5x por semana' : '2x por semana'} · permanência média {l.id === 'casa' ? '12h' : l.id === 'trabalho' ? '8h30' : '1h'}</p>
                  </div>
                  <button className="text-xs text-secondary px-2 min-h-[36px]" onClick={() => toast(`"${l.nome}" marcado como local seguro`)}>
                    Local seguro
                  </button>
                </Card>
              )
            })}
            <Card variante="highlight">
              <p className="font-medium text-text text-sm flex items-center gap-1.5"><Sparkles size={15} className="text-primary" /> Lugares novos detectados</p>
              <p className="text-sm text-text-muted mt-1.5">Você visitou um local novo no Pina ontem às 21h. Quer salvar?</p>
              <div className="flex gap-2 mt-3">
                <Button tamanho="sm" onClick={() => toast('Local salvo nos seus lugares')}>Salvar</Button>
                <Button tamanho="sm" variante="ghost" onClick={() => toast('Ignorado')}>Ignorar</Button>
              </div>
            </Card>
          </div>
        )}

        {/* Aba Rotas */}
        {aba === 'Rotas' && (
          <div className="space-y-3">
            {rotasData.map((r) => (
              <Card key={r.id}>
                <p className="font-medium text-text text-sm">{r.nome}</p>
                <p className="text-xs text-text-muted mt-0.5">
                  Habitual às {r.horarioHabitual} · {r.meio === 'a_pe' ? 'a pé' : r.meio === 'onibus' ? 'ônibus' : 'carro'} · ~{r.duracaoMin} min
                </p>
                <div className="mt-2"><MiniMapa pontos={r.pontos} altura={120} /></div>
                <div className="flex items-center justify-between mt-2">
                  <RiskIndicator nivel={r.id === 'r3' ? 'medio' : 'baixo'} tamanho="sm" />
                  {r.id === 'r3' && <button className="text-xs text-secondary" onClick={() => navigate('/rede/rota-segura')}>Ver alternativa mais segura →</button>}
                </div>
                <p className="text-[11px] text-text-muted mt-2">
                  Faixa de tolerância: se você sair desta área sem avisar, vou verificar se está tudo bem.
                </p>
              </Card>
            ))}
          </div>
        )}

        {/* Aba Fontes */}
        {aba === 'Fontes' && (
          <div className="space-y-3">
            <p className="text-xs text-text-muted">Tudo o que o agente sabe vem dos apps que <strong>você</strong> escolheu conectar.</p>
            {fontes.map((f) => {
              const conectado = appsConectados.includes(f.id)
              const pausado = fontesPausadas.includes(f.id)
              return (
                <Card key={f.id} className={!conectado ? 'opacity-70' : ''}>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-text">{f.nome}</p>
                    {conectado && <Toggle ligado={!pausado} onChange={() => toggleFontePausada(f.id)} rotulo={`Fonte ${f.nome}`} />}
                  </div>
                  {conectado ? (
                    <>
                      {f.dados && <p className="text-xs text-text mt-1">{f.dados}</p>}
                      <p className="text-xs text-text-muted mt-1">Usado para: {f.uso}</p>
                      <div className="flex gap-3 mt-2">
                        <button className="text-xs text-secondary min-h-[32px]" onClick={() => setVerDados(f.nome)}>Ver dados</button>
                        <button className="text-xs text-text-muted min-h-[32px]" onClick={() => { desconectarApp(f.id); toast(`${f.nome} desconectado`) }}>Desconectar</button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-text-muted">Não conectado</p>
                      <Button tamanho="sm" variante="secondary" onClick={() => { setConectarAppSel((appsJson as AppConectavel[]).find((a) => a.id === f.id) ?? null); setFaseConexao('autorizar') }}>
                        Conectar
                      </Button>
                    </div>
                  )}
                </Card>
              )
            })}
            <Card>
              <p className="text-sm font-medium text-text">Rede Guardião (mapa colaborativo)</p>
              <p className="text-xs text-text-muted mt-1">14 alertas ativos perto das suas rotas · Usado para: aumentar a atenção em trechos escuros e áreas com assaltos</p>
            </Card>
            <Card>
              <p className="text-sm font-medium text-text">Amigos</p>
              <p className="text-xs text-text-muted mt-1">3 amigos compartilhando localização · Usado para: "Estamos juntos" e avisar amigos próximos em um alerta</p>
            </Card>
          </div>
        )}

        {/* Aba Histórico */}
        {aba === 'Histórico' && (
          <div className="space-y-3">
            <div className="flex gap-1.5 flex-wrap">
              {([['todos', 'Todos'], ['notificacao', 'Notificação'], ['ligacao', 'Ligação'], ['contatos', 'Contatos']] as const).map(([v, r]) => (
                <button key={v} onClick={() => setFiltroHistorico(v)} className={`px-3 py-1.5 rounded-full text-xs font-medium ${filtroHistorico === v ? 'bg-primary text-white' : 'bg-surface text-text-muted'}`}>
                  {r}
                </button>
              ))}
            </div>
            {historico.map((e) => (
              <Card key={e.id} className="!p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-text flex-1">{e.motivo}</p>
                  <div className="flex gap-1 ml-2">
                    {[Bell, PhoneCall, Siren].map((I, i) => (
                      <I key={i} size={15} className={e.etapaAlcancada > i ? 'text-warning' : 'text-surface-muted'} />
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-text-muted mt-0.5">{haQuanto(e.dataHora)}{e.silencioso && ' · alerta silencioso'}{e.disfarce && ' · modo disfarce'}</p>
                <p className="text-xs text-text-muted mt-1">{e.resolucao}</p>
                <button className="text-xs text-secondary mt-2 min-h-[32px]" onClick={() => toast('Anotado! Vou gerar menos alertas parecidos 💚')}>
                  Isso era normal
                </button>
              </Card>
            ))}
            {historico.length === 0 && <p className="text-sm text-text-muted text-center py-6">Nenhum evento nesse filtro.</p>}
          </div>
        )}

        {/* Ajustes rápidos */}
        <Card>
          <p className="font-medium text-text text-sm mb-2">Sensibilidade</p>
          <div className="flex gap-2">
            {sensibilidades.map(([v, r]) => (
              <button
                key={v}
                onClick={() => setConfigCascata({ sensibilidade: v })}
                className={`flex-1 py-2 rounded-xl text-xs font-medium ${configCascata.sensibilidade === v ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}
              >
                {r}
              </button>
            ))}
          </div>
          <button onClick={() => navigate('/perfil')} className="w-full text-sm text-secondary mt-4 min-h-[36px] flex items-center justify-center gap-1">
            Editar cascata e contatos <ChevronRight size={15} />
          </button>
          <button onClick={() => navigate('/agente/como-funciona')} className="w-full text-sm text-secondary min-h-[36px] flex items-center justify-center gap-1">
            <HelpCircle size={15} /> Como o agente funciona?
          </button>
        </Card>
      </div>

      {/* Sheet: detalhe do bloco da rotina */}
      <BottomSheet aberto={!!blocoSel} aoFechar={() => setBlocoSel(null)} titulo="Padrão aprendido">
        {blocoSel && (
          <div>
            <p className="text-sm text-text">{blocoSel.texto}</p>
            <p className="text-xs text-text-muted mt-1">Aprendido a partir de {fonteDoLocal[blocoSel.local]}</p>
            <div className="space-y-1 mt-4">
              <Button variante="secondary" className="w-full" onClick={() => { toast('Confirmado! Continuo contando com esse padrão'); setBlocoSel(null) }}>
                <Check size={15} /> Isso está certo
              </Button>
              <Button variante="secondary" className="w-full" onClick={() => { toast('Me conta o que mudou que eu reaprendo'); setBlocoSel(null) }}>
                Isso mudou
              </Button>
              <Button variante="ghost" className="w-full" onClick={() => { toast('Padrão ignorado'); setBlocoSel(null) }}>
                Ignorar este padrão
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Sheet: pausar */}
      <BottomSheet aberto={pausarAberto} aoFechar={() => setPausarAberto(false)} titulo="Pausar o agente">
        <div className="space-y-1">
          {[['30 min', 30], ['1 hora', 60], ['Até amanhã', 14 * 60], ['Até eu reativar', undefined]].map(([r, m]) => (
            <button key={r as string} onClick={() => pausar(m as number | undefined)} className="w-full text-left py-3 text-sm text-text flex items-center gap-2 min-h-[44px]">
              {m === undefined ? <X size={15} className="text-text-muted" /> : <Pause size={15} className="text-text-muted" />} {r}
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Sheet: ver dados */}
      <BottomSheet aberto={!!verDados} aoFechar={() => setVerDados(null)} titulo={verDados ?? ''}>
        <ul className="text-sm text-text-muted space-y-2">
          <li>• Últimos 7 dias de histórico resumido</li>
          <li>• Horários e locais agregados (nunca o conteúdo bruto)</li>
          <li>• Nada é compartilhado com terceiros</li>
        </ul>
        <Button className="w-full mt-4" onClick={() => setVerDados(null)}>Entendi</Button>
      </BottomSheet>

      {/* Sheet: conectar app (reuso simplificado do fluxo da Etapa 2) */}
      <BottomSheet aberto={!!conectarAppSel} aoFechar={() => setConectarAppSel(null)} titulo={conectarAppSel ? `Conectar ${conectarAppSel.nome}` : ''}>
        {conectarAppSel && faseConexao === 'autorizar' ? (
          <div>
            <p className="text-sm text-text">O <strong>Guardião</strong> quer acessar sua conta do <strong>{conectarAppSel.nome}</strong></p>
            <ul className="mt-3 space-y-1.5">
              {conectarAppSel.acessa.map((a) => <li key={a} className="flex items-center gap-2 text-sm text-text"><Check size={15} className="text-primary" /> {a}</li>)}
            </ul>
            <div className="flex gap-3 mt-5">
              <Button variante="ghost" className="flex-1" onClick={() => setConectarAppSel(null)}>Cancelar</Button>
              <Button className="flex-1" onClick={() => { setFaseConexao('carregando'); setTimeout(() => { conectarApp(conectarAppSel.id); setConectarAppSel(null); setFaseConexao('autorizar'); toast(`${conectarAppSel.nome} conectado`) }, 2200) }}>Autorizar</Button>
            </div>
          </div>
        ) : (
          <div className="py-10 flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full border-4 border-primary-soft border-t-primary animate-spin" />
            <p className="text-sm text-text">Conectando…</p>
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
