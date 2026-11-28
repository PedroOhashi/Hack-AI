import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import Svg, { Circle } from 'react-native-svg'
import {
  Bell, Brain, Car, CheckCircle2, Clock, Dumbbell, GraduationCap, Home as HomeIcon,
  MapPin, Megaphone, MessageCircle, Mic, Navigation, RefreshCw, Share2, ShieldAlert,
  ShieldCheck, Siren, Sparkles, Users,
} from 'lucide-react-native'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Avatar } from '../../components/Avatar'
import { BottomSheet } from '../../components/BottomSheet'
import { Button } from '../../components/Button'
import { Input, Select } from '../../components/Form'
import { RiskIndicator } from '../../components/RiskIndicator'
import { MiniMapa } from '../../components/MiniMapa'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import { distanciaMetros, fmtDistancia, haQuanto } from '../../utils'
import {
  bairros, getNoticias, getOcorrencias, getRotas, rotina, usuarioBase,
  type Bairro, type Noticia, type Ocorrencia, type Rota,
} from '../../services'

const iconeLocal: Record<string, typeof HomeIcon> = {
  casa: HomeIcon, trabalho: Car, academia: Dumbbell, faculdade: GraduationCap,
}

import { iconesTipo, rotulosTipo } from '../../utils'

const reportesRapidos = [
  { tipo: 'assalto', rotulo: 'Assalto', icone: '🚨' },
  { tipo: 'acidente', rotulo: 'Acidente', icone: '🚗' },
  { tipo: 'pouca_iluminacao', rotulo: 'Pouca iluminação', icone: '🌑' },
  { tipo: 'atividade_suspeita', rotulo: 'Atividade suspeita', icone: '👀' },
  { tipo: 'alagamento', rotulo: 'Alagamento', icone: '🌊' },
  { tipo: 'outro', rotulo: 'Outro', icone: '📍' },
]

const placeholdersChat = [
  'Como está o Pina agora à noite?',
  'Qual a rota mais segura até a faculdade?',
  'Boa Viagem está tranquila hoje?',
]

export default function Inicio() {
  const toast = useToast()
  const {
    usuario, appsConectados, statusAgente, estadoRotina, setEstadoRotina, setStatusAgente,
    agentePausadoAte, pausarAgenteAte, registrarCheckIn, adicionarRelato,
    amigos, sessoesEstamosJuntos, eventosAgente,
  } = useStore()

  const nome = usuario.nome || 'Ana'
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[] | null>(null)
  const [noticias, setNoticias] = useState<Noticia[] | null>(null)
  const [rotas, setRotas] = useState<Rota[] | null>(null)
  const [notificacoesAbertas, setNotificacoesAbertas] = useState(false)
  const [compartilharAberto, setCompartilharAberto] = useState(false)
  const [foraDaRotinaAberto, setForaDaRotinaAberto] = useState(false)
  const [reporteAberto, setReporteAberto] = useState(false)
  const [placeholderIdx, setPlaceholderIdx] = useState(0)
  const [atualizando, setAtualizando] = useState(false)
  const [formFora, setFormFora] = useState({ destino: '', volta: '' })
  const [duracaoCompartilhar, setDuracaoCompartilhar] = useState('1h')

  const agora = new Date()
  const hora = agora.getHours()
  const diaUtil = agora.getDay() >= 1 && agora.getDay() <= 5
  const noTrabalho = diaUtil && hora >= 9 && hora < 18
  const posicaoAtual = noTrabalho ? usuarioBase.trabalho : usuarioBase.casa
  const bairroAtual: Bairro = useMemo(() => {
    const alvo = noTrabalho ? 'boa-vista' : 'gracas'
    return bairros.find((b) => b.id === alvo) ?? bairros[0]
  }, [noTrabalho])

  const carregar = useCallback(async () => {
    const [o, n, r] = await Promise.all([getOcorrencias(), getNoticias(), getRotas()])
    setOcorrencias(o); setNoticias(n); setRotas(r)
  }, [])

  useEffect(() => {
    carregar()
    const t = setInterval(() => setPlaceholderIdx((i) => (i + 1) % placeholdersChat.length), 3500)
    return () => clearInterval(t)
  }, [carregar])

  const pullRefresh = async () => {
    setAtualizando(true)
    await carregar()
    setAtualizando(false)
    toast('Tudo atualizado')
  }

  const diaSemana = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'][agora.getDay()]
  const agendaHoje = rotina.semana.find((d) => d.dia === diaSemana)?.agenda ?? []
  const horaStr = `${String(hora).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`
  const blocoAtual = agendaHoje.find((b) => (!b.de || b.de <= horaStr) && (!b.ate || b.ate > horaStr)) ?? agendaHoje[0]
  const proximoBloco = agendaHoje[agendaHoje.indexOf(blocoAtual) + 1]
  const localAtual = rotina.locais.find((l) => l.id === blocoAtual?.local)
  const localProximo = rotina.locais.find((l) => l.id === proximoBloco?.local)
  const rotaPrevista = rotas?.find((r) => r.nome.includes('Trabalho')) ?? rotas?.[0]

  const perto = useMemo(
    () => (ocorrencias ?? [])
      .filter((o) => o.status === 'ativo')
      .map((o) => ({ o, d: distanciaMetros(o, posicaoAtual) }))
      .filter((x) => x.d <= 1000)
      .sort((a, b) => a.d - b.d),
    [ocorrencias, posicaoAtual]
  )
  const relatos24h = (ocorrencias ?? []).filter((o) => Date.now() - new Date(o.dataHora).getTime() < 86400e3).length
  const manchete = noticias?.find((n) => n.bairroId === bairroAtual.id) ?? noticias?.[0]
  const amigosPerto = amigos.filter((a) => a.compartilhando !== 'pausado' && distanciaMetros(a, posicaoAtual) <= 2000)
  const sessaoAtiva = sessoesEstamosJuntos.find((s) => s.status === 'ativa')
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'

  // Botão de pânico — segurar 3s
  const [progPanico, setProgPanico] = useState(0)
  const panicoTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const iniciarPanico = () => {
    const inicio = Date.now()
    panicoTimer.current = setInterval(() => {
      const p = Math.min(1, (Date.now() - inicio) / 3000)
      setProgPanico(p)
      if (p >= 1) {
        cancelarPanico()
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
        router.push('/cascata?inicio=etapa3')
      }
    }, 50)
  }
  const cancelarPanico = () => {
    if (panicoTimer.current) clearInterval(panicoTimer.current)
    panicoTimer.current = null
    setProgPanico(0)
  }

  const reportarRapido = (tipo: string) => {
    adicionarRelato({
      id: `rp${Date.now()}`, categoria: 'seguranca', tipo,
      descricao: rotulosTipo[tipo] ?? 'Alerta', lat: posicaoAtual.lat, lng: posicaoAtual.lng,
      bairroId: bairroAtual.id, dataHora: new Date().toISOString(), expiraEm: null,
      status: 'ativo', autorId: 'usuario', anonimo: false,
      confirmacoes: 0, negacoes: 0, uteis: 0, comentarios: [],
    })
    setReporteAberto(false)
    toast('Alerta publicado no mapa')
  }

  const st = (() => {
    if (estadoRotina === 'alerta')
      return {
        variante: 'danger' as const, icone: <Siren size={26} color="#C8553D" />,
        titulo: 'Alerta em andamento', texto: 'Seus contatos foram avisados',
        extra: <Button variante="danger" tamanho="sm" className="mt-2 self-start" onPress={() => setEstadoRotina('normal')}>Cancelar alerta</Button>,
      }
    if (estadoRotina === 'desvio')
      return {
        variante: 'alert' as const, icone: <ShieldAlert size={26} color="#E07A5F" />,
        titulo: 'Algo diferente na sua rotina', texto: 'Você saiu da rota habitual de volta para casa.',
        extra: (
          <View className="flex-row gap-2 mt-2">
            <Button tamanho="sm" onPress={() => { setEstadoRotina('normal'); toast('Que bom que está tudo bem 💚') }}>Estou bem</Button>
            <Button tamanho="sm" variante="secondary" onPress={() => router.push('/agente')}>Ver detalhes</Button>
          </View>
        ),
      }
    if (statusAgente === 'pausado')
      return {
        variante: 'default' as const, icone: <Clock size={26} color="#7A8085" />,
        titulo: `Agente pausado até ${agentePausadoAte ? new Date(agentePausadoAte).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '18:00'}`,
        texto: '',
        extra: <Button tamanho="sm" variante="secondary" className="mt-2 self-start" onPress={() => { pausarAgenteAte(null); setStatusAgente('ativo') }}>Retomar</Button>,
      }
    if (statusAgente === 'aprendendo')
      return {
        variante: 'highlight' as const, icone: <Brain size={26} color="#3A8E8C" />,
        titulo: 'Aprendendo sua rotina', texto: '',
        extra: (
          <View className="mt-2">
            <View className="flex-row justify-between mb-1"><Text className="text-xs text-text-muted">Dia 3 de 7</Text><Text className="text-xs text-text-muted">43%</Text></View>
            <View className="h-1.5 rounded-full bg-surface overflow-hidden"><View className="h-full bg-primary rounded-full" style={{ width: '43%' }} /></View>
          </View>
        ),
      }
    return {
      variante: 'highlight' as const, icone: <ShieldCheck size={26} color="#3A8E8C" />,
      titulo: 'Tudo certo por aqui', texto: 'Você está na sua rotina normal.', extra: null,
    }
  })()

  const LocalIcone = localAtual ? (iconeLocal[localAtual.id] ?? MapPin) : MapPin

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={pullRefresh} colors={['#3A8E8C']} />}
      >
        {/* Cabeçalho */}
        <View className="px-4 pt-4 pb-2 flex-row items-center gap-2">
          <View className="flex-1">
            <Text className="font-bold text-xl text-text">{saudacao}, {nome}</Text>
            <Text className="text-xs text-text-muted">Estamos com você</Text>
          </View>
          <Pressable onPress={() => setNotificacoesAbertas(true)} accessibilityLabel="Notificações" className="w-11 h-11 items-center justify-center rounded-full bg-surface">
            <Bell size={20} color="#2F3437" />
          </Pressable>
          <Pressable onPress={() => router.push('/perfil')} accessibilityLabel="Perfil" className="w-11 h-11 items-center justify-center">
            <Avatar nome={nome} tamanho={40} />
          </Pressable>
        </View>

        <View className="px-4 gap-4">
          {/* Card de status */}
          <Card variante={st.variante} className="py-5" onPress={() => router.push('/agente')}>
            <View className="flex-row items-center gap-3">
              <View className="w-12 h-12 rounded-full bg-surface/70 items-center justify-center">{st.icone}</View>
              <View className="flex-1">
                <Text className="font-bold text-lg text-text">{st.titulo}</Text>
                {!!st.texto && <Text className="text-sm text-text-muted">{st.texto}</Text>}
              </View>
            </View>
            {st.extra}
            <Text className="text-[11px] text-text-muted mt-3">
              Última verificação há 2 min · {appsConectados.length || 5} apps conectados
            </Text>
          </Card>

          {/* Agora e a seguir */}
          <Card>
            <View className="flex-row items-center gap-1.5 mb-3">
              <Sparkles size={15} color="#3A8E8C" />
              <Text className="font-medium text-text text-sm">Agora e a seguir</Text>
            </View>
            {!rotas ? (
              <View className="gap-2">
                <View className="h-10 rounded-xl bg-surface-muted" />
                <View className="h-[140px] rounded-xl bg-surface-muted" />
              </View>
            ) : (
              <>
                <View className="flex-row items-center gap-2">
                  <LocalIcone size={16} color="#3A8E8C" />
                  <Text className="text-sm text-text"><Text className="font-bold">Agora:</Text> {localAtual ? `${localAtual.nome} · ${localAtual.bairro}` : 'Em casa'}</Text>
                </View>
                {localProximo && (
                  <View className="flex-row items-center gap-2 mt-2">
                    <Clock size={16} color="#5B7DB1" />
                    <Text className="text-sm text-text"><Text className="font-bold">Próximo:</Text> {localProximo.nome} às {proximoBloco.de} · {localProximo.bairro}</Text>
                  </View>
                )}
                {rotaPrevista && localProximo && (
                  <View className="mt-3">
                    <Text className="text-xs text-text-muted mb-1.5">Rota prevista · ~{rotaPrevista.duracaoMin} min de {rotaPrevista.meio === 'a_pe' ? 'caminhada' : rotaPrevista.meio}</Text>
                    <MiniMapa pontos={rotaPrevista.pontos} />
                    <Pressable onPress={() => router.push('/rede')} className="flex-row items-center mt-2">
                      <RiskIndicator nivel={bairroAtual.nivelRisco} tamanho="sm" />
                      <Text className="text-[11px] text-text-muted ml-2">Trajeto de risco {riscoRotulo(bairroAtual.nivelRisco)} após 21h</Text>
                    </Pressable>
                  </View>
                )}
              </>
            )}
          </Card>

          {/* Ações rápidas 2×2 */}
          <View className="flex-row flex-wrap gap-3">
            {[
              { Icone: CheckCircle2, rotulo: 'Estou bem', acao: () => { registrarCheckIn(); toast('Check-in registrado 💚') } },
              { Icone: Share2, rotulo: 'Compartilhar localização', acao: () => setCompartilharAberto(true) },
              { Icone: Navigation, rotulo: 'Vou sair da rotina', acao: () => setForaDaRotinaAberto(true) },
              { Icone: Megaphone, rotulo: 'Alertar no mapa', acao: () => setReporteAberto(true) },
            ].map((a) => (
              <Pressable
                key={a.rotulo}
                onPress={a.acao}
                className="bg-surface rounded-2xl p-4 items-center justify-center gap-2"
                style={({ pressed }) => [{ width: '47.5%', minHeight: 88, shadowColor: '#2F3437', shadowOpacity: 0.08, shadowRadius: 3, elevation: 1 }, pressed && { opacity: 0.85 }]}
              >
                <a.Icone size={22} color="#3A8E8C" />
                <Text className="text-xs font-medium text-text text-center">{a.rotulo}</Text>
              </Pressable>
            ))}
          </View>

          {/* Pergunte ao Guardião */}
          <Pressable onPress={() => router.push('/chat')} className="bg-surface rounded-full px-4 py-3.5 flex-row items-center gap-3" style={{ shadowColor: '#2F3437', shadowOpacity: 0.08, shadowRadius: 3, elevation: 1 }}>
            <Mic size={18} color="#3A8E8C" />
            <Text className="text-sm text-text-muted flex-1" numberOfLines={1}>{placeholdersChat[placeholderIdx]}</Text>
            <MessageCircle size={16} color="#7A8085" />
          </Pressable>

          {/* Botão de pânico */}
          <View className="items-center pt-2">
            <Pressable
              onPressIn={iniciarPanico}
              onPressOut={cancelarPanico}
              accessibilityLabel="Botão de pânico — segure por 3 segundos"
              style={{ width: 144, height: 144 }}
            >
              <Svg viewBox="0 0 144 144" width={144} height={144} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
                <Circle cx="72" cy="72" r="66" fill="none" stroke="#F7E3DE" strokeWidth={8} />
                <Circle
                  cx="72" cy="72" r="66" fill="none" stroke="#C8553D" strokeWidth={8}
                  strokeLinecap="round" strokeDasharray={2 * Math.PI * 66}
                  strokeDashoffset={2 * Math.PI * 66 * (1 - progPanico)}
                />
              </Svg>
              <View className="absolute rounded-full bg-danger items-center justify-center" style={{ inset: 10 }}>
                <Siren size={30} color="#fff" />
                <Text className="text-xs font-semibold mt-1 text-white text-center px-4">Segure para pedir ajuda</Text>
              </View>
            </Pressable>
            <Text className="text-[11px] text-text-muted mt-2">Seus contatos de segurança serão avisados imediatamente.</Text>
          </View>

          {/* Sua região */}
          <Card>
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1.5">
                <MapPin size={15} color="#3A8E8C" />
                <Text className="font-medium text-text text-sm">{bairroAtual.nome}</Text>
              </View>
              <RiskIndicator nivel={bairroAtual.nivelRisco} tamanho="sm" />
            </View>
            <Text className="text-xs text-text-muted mt-1">Índice de criminalidade: {bairroAtual.indiceCriminalidade}/100</Text>
            <Pressable onPress={() => router.push('/rede')} className="min-h-[32px] justify-center">
              <Text className="text-sm text-secondary mt-1">{relatos24h} relatos nas últimas 24h perto de você →</Text>
            </Pressable>
            {manchete && (
              <Pressable onPress={() => router.push('/rede?visao=noticias')} className="border-t border-surface-muted pt-2 mt-1">
                <Text className="text-sm text-text"><Text className="text-xs text-text-muted">Última manchete · </Text>{manchete.titulo}</Text>
              </Pressable>
            )}
          </Card>

          {/* Alertas perto */}
          <View>
            <Text className="text-sm font-medium text-text mb-2 px-1">Alertas perto de você</Text>
            {!ocorrencias ? (
              <View className="h-16 rounded-xl bg-surface-muted" />
            ) : perto.length === 0 ? (
              <Text className="text-xs text-text-muted px-1">Nenhum alerta ativo a menos de 1 km. Que bom! 💚</Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 4, paddingBottom: 4 }}>
                {perto.slice(0, 8).map(({ o, d }) => (
                  <Pressable key={o.id} onPress={() => router.push('/rede')} className="bg-surface rounded-xl px-3 py-2.5" style={{ minWidth: 190, shadowColor: '#2F3437', shadowOpacity: 0.08, shadowRadius: 3, elevation: 1 }}>
                    <Text className="text-xs font-medium text-text">{iconesTipo[o.tipo] ?? '📍'} {rotulosTipo[o.tipo] ?? o.tipo}</Text>
                    <Text className="text-[11px] text-text-muted mt-0.5">{fmtDistancia(d)} · confirmado {haQuanto(o.dataHora)}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>

          {/* Amigos */}
          <Card>
            <View className="flex-row items-center gap-1.5 mb-2">
              <Users size={15} color="#3A8E8C" />
              <Text className="font-medium text-text text-sm">Amigos</Text>
            </View>
            {sessaoAtiva ? (
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-sm font-medium text-text">{sessaoAtiva.nome}</Text>
                  <Text className="text-xs text-text-muted">{sessaoAtiva.membros.length} de {sessaoAtiva.membros.length} dentro do raio ✓</Text>
                </View>
                <Button tamanho="sm" onPress={() => router.push(`/amigos/estamos-juntos/${sessaoAtiva.id}`)}>Abrir</Button>
              </View>
            ) : (
              <>
                {amigosPerto.length > 0 && (
                  <View className="flex-row items-center gap-2 mb-2">
                    <View className="flex-row">
                      {amigosPerto.slice(0, 4).map((a) => (
                        <View key={a.id} style={{ marginLeft: -8, borderRadius: 999, borderWidth: 2, borderColor: '#fff' }}>
                          <Avatar nome={a.nome} tamanho={30} />
                        </View>
                      ))}
                    </View>
                    <Text className="text-xs text-text-muted flex-1">
                      {amigosPerto.map((a) => a.nome.split(' ')[0]).slice(0, 2).join(' e ')} estão a menos de 2 km
                    </Text>
                  </View>
                )}
                <Button tamanho="sm" variante="secondary" className="self-start" onPress={() => router.push('/amigos')}>
                  Criar "Estamos juntos"
                </Button>
              </>
            )}
          </Card>

          {/* Atividade do agente */}
          <Card>
            <Text className="font-medium text-text text-sm mb-2">Atividade do agente</Text>
            {(eventosAgente.length ? eventosAgente.slice(0, 2) : null) ? (
              eventosAgente.slice(0, 2).map((e) => (
                <Text key={e.id} className="text-xs text-text-muted py-1">· {e.motivo} — {e.resolucao}</Text>
              ))
            ) : (
              <Text className="text-xs text-text-muted">Nenhum evento registrado ainda. Vou avisar quando algo acontecer.</Text>
            )}
          </Card>

          <Pressable onPress={() => toast('Modo demonstração ativo')} className="items-center py-2">
            <Text className="text-[11px] text-text-muted">demo · dados simulados</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Notificações */}
      <BottomSheet aberto={notificacoesAbertas} aoFechar={() => setNotificacoesAbertas(false)} titulo="Notificações">
        {[
          '⚠️ Alerta novo em Santo Amaro — atividade suspeita há 25 min',
          '💚 Bia chegou em casa',
          '📰 Notícia nova no seu bairro',
        ].map((n, i) => (
          <Text key={i} className="text-sm text-text py-2 border-b border-surface-muted/50">{n}</Text>
        ))}
      </BottomSheet>

      {/* Compartilhar localização */}
      <BottomSheet aberto={compartilharAberto} aoFechar={() => setCompartilharAberto(false)} titulo="Compartilhar localização">
        <Text className="text-sm text-text-muted">Seus amigos verão sua localização ao vivo por:</Text>
        <View className="flex-row gap-2 mt-3">
          {['30 min', '1h', '4h', 'Sempre'].map((d) => (
            <Pressable
              key={d}
              onPress={() => setDuracaoCompartilhar(d)}
              className={`px-3.5 py-2 rounded-full ${duracaoCompartilhar === d ? 'bg-primary' : 'bg-surface-muted'}`}
            >
              <Text className={`text-sm font-medium ${duracaoCompartilhar === d ? 'text-white' : 'text-text'}`}>{d}</Text>
            </Pressable>
          ))}
        </View>
        <Button className="w-full mt-5" onPress={() => { setCompartilharAberto(false); toast(`Localização compartilhada por ${duracaoCompartilhar}`) }}>
          Compartilhar agora
        </Button>
      </BottomSheet>

      {/* Vou sair da rotina */}
      <BottomSheet aberto={foraDaRotinaAberto} aoFechar={() => setForaDaRotinaAberto(false)} titulo="Vou sair da rotina">
        <Text className="text-sm text-text-muted">Me avise para onde você vai — assim não confundo com emergência.</Text>
        <View className="gap-4 mt-4">
          <Input rotulo="Destino" placeholder="Ex.: Shopping RioMar" value={formFora.destino} onChangeText={(t) => setFormFora({ ...formFora, destino: t })} />
          <Input rotulo="De volta até" placeholder="Ex.: 23:00" value={formFora.volta} onChangeText={(t) => setFormFora({ ...formFora, volta: t })} />
          <Button className="w-full" disabled={!formFora.destino.trim()} onPress={() => { setForaDaRotinaAberto(false); toast('Anotado! Fique tranquila 💚') }}>
            Avisar o agente
          </Button>
        </View>
      </BottomSheet>

      {/* Reporte rápido */}
      <BottomSheet aberto={reporteAberto} aoFechar={() => setReporteAberto(false)} titulo="O que está acontecendo?">
        <View className="flex-row flex-wrap gap-2">
          {reportesRapidos.map((r) => (
            <Pressable key={r.tipo} onPress={() => reportarRapido(r.tipo)} className="bg-surface-muted rounded-xl px-4 py-3 flex-row items-center gap-2">
              <Text>{r.icone}</Text>
              <Text className="text-sm font-medium text-text">{r.rotulo}</Text>
            </Pressable>
          ))}
        </View>
      </BottomSheet>
    </View>
  )
}

function riscoRotulo(n: string) {
  return n === 'baixo' ? 'baixo' : n === 'medio' ? 'médio' : 'alto'
}
