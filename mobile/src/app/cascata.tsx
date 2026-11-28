import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as Speech from 'expo-speech'
import * as Haptics from 'expo-haptics'
import { Bell, CheckCircle2, MapPin, PhoneCall, Play, Siren, XCircle } from 'lucide-react-native'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Badge } from '../components/Badge'
import { Header } from '../components/Header'
import { Mapa, Marcador } from '../components/Mapa'
import { PinoUsuario } from '../components/pins'
import { useStore } from '../store/useStore'
import { posicaoSimulada } from '../utils'
import { usuarioBase } from '../services'

type Etapa = 'deteccao' | 'notificacao' | 'chamada' | 'ligacao' | 'acionamento' | 'encerramento'

const sinais = [
  { nome: 'Desvio de rota', peso: 35 },
  { nome: 'Parada inesperada', peso: 25 },
  { nome: 'Horário incomum', peso: 20 },
  { nome: 'Velocidade anômala', peso: 20 },
]

export default function Cascata() {
  const { inicio } = useLocalSearchParams<{ inicio?: string }>()
  const { configCascata, contatosSeguranca, palavraSeguranca, palavraCoacao, adicionarEventoAgente, setEstadoRotina } = useStore()
  const [etapa, setEtapa] = useState<Etapa>(inicio === 'etapa3' ? 'acionamento' : 'deteccao')
  const [velocidade, setVelocidade] = useState(1)
  const [countdown, setCountdown] = useState(0)
  const [tentativaPalavra, setTentativaPalavra] = useState('')
  const [resolucao, setResolucao] = useState('')
  const [silencioso, setSilencioso] = useState(false)
  const [painel, setPainel] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const inicioTs = useRef(Date.now())
  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

  const irPara = (e: Etapa) => {
    setEtapa(e)
    if (e === 'notificacao') { setCountdown(configCascata.esperaNotificacaoMin * 60); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning) }
    if (e === 'ligacao') { setCountdown(configCascata.esperaLigacaoMin * 60); Speech.speak('Oi! Sou o Guardião. Está tudo bem? Diga sua palavra de segurança.', { language: 'pt-BR' }) }
    if (e === 'acionamento') setEstadoRotina('alerta')
  }

  // countdown das etapas 1 e 2
  useEffect(() => {
    if (etapa !== 'notificacao' && etapa !== 'ligacao') return
    timer.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= velocidade) {
          if (timer.current) clearInterval(timer.current)
          irPara(etapa === 'notificacao' ? 'ligacao' : 'acionamento')
          return 0
        }
        return c - velocidade
      })
    }, 1000)
    return () => { if (timer.current) clearInterval(timer.current) }
  }, [etapa, velocidade])

  const finalizar = (res: string, sil = false, etapaAlcancada: 0 | 1 | 2 | 3 = 3) => {
    setResolucao(res)
    setSilencioso(sil)
    setEstadoRotina('normal')
    adicionarEventoAgente({
      id: `ev${Date.now()}`, motivo: 'Demonstração da cascata', dataHora: new Date().toISOString(),
      etapaAlcancada, resolucao: res, duracaoSeg: Math.round((Date.now() - inicioTs.current) / 1000), silencioso: sil,
    })
    setEtapa('encerramento')
  }

  const verificarPalavra = () => {
    const p = tentativaPalavra.trim().toLowerCase()
    if (palavraCoacao && p === palavraCoacao.toLowerCase())
      finalizar('Palavra de coação — contatos avisados em silêncio', true, 3)
    else if (p === palavraSeguranca.toLowerCase())
      finalizar('Palavra correta — usuária confirmou que está bem', false, 2)
    else {
      setTentativaPalavra('')
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    }
  }

  const mm = String(Math.floor(countdown / 60)).padStart(2, '0')
  const ss = String(countdown % 60).padStart(2, '0')
  const etapaNum = { deteccao: 0, notificacao: 1, chamada: 2, ligacao: 2, acionamento: 3, encerramento: 3 }[etapa]

  return (
    <View className="flex-1 bg-background">
      <Header titulo="Cascata de segurança" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}>
        <View className="flex-row items-center justify-between">
          <Badge cor="warning">MODO DEMONSTRAÇÃO</Badge>
          <Pressable onPress={() => setVelocidade(velocidade === 1 ? 2 : 1)} className="px-3 py-1.5 rounded-full bg-surface">
            <Text className="text-xs font-medium text-secondary">{velocidade}× velocidade</Text>
          </Pressable>
        </View>

        {/* progresso das etapas */}
        <View className="flex-row gap-1.5">
          {['Detecção', 'Notificação', 'Ligação', 'Acionamento'].map((n, i) => (
            <View key={n} className={`flex-1 rounded-full py-1 items-center ${i <= etapaNum ? 'bg-primary' : 'bg-surface-muted'}`}>
              <Text className={`text-[10px] font-medium ${i <= etapaNum ? 'text-white' : 'text-text-muted'}`}>{n}</Text>
            </View>
          ))}
        </View>

        {etapa === 'deteccao' && (
          <Card>
            <Text className="font-bold text-lg text-text mb-2">Sinais detectados</Text>
            {sinais.map((s) => (
              <View key={s.nome} className="flex-row items-center justify-between py-1.5">
                <Text className="text-sm text-text">{s.nome}</Text>
                <Text className="text-sm font-semibold text-warning">+{s.peso}</Text>
              </View>
            ))}
            <View className="border-t border-surface-muted mt-2 pt-2 flex-row justify-between">
              <Text className="font-medium text-text">Pontuação de risco</Text>
              <Text className="font-bold text-danger">100/100</Text>
            </View>
            <Button className="w-full mt-4" onPress={() => irPara('notificacao')}>Iniciar verificação</Button>
          </Card>
        )}

        {etapa === 'notificacao' && (
          <Card variante="alert">
            <View className="items-center py-4">
              <Bell size={32} color="#E07A5F" />
              <Text className="font-bold text-lg text-text mt-3">Ana, está tudo bem?</Text>
              <Text className="text-sm text-text-muted text-center mt-1">Percebi algo diferente na sua rotina. Responda para eu saber que você está segura.</Text>
              <Text className="font-bold text-4xl text-warning mt-4">{mm}:{ss}</Text>
              <Text className="text-xs text-text-muted">Se não responder, ligo para você</Text>
              <View className="flex-row gap-2 mt-4 w-full">
                <Button className="flex-1" onPress={() => finalizar('Usuária confirmou na notificação', false, 1)}>Estou bem</Button>
                <Button variante="secondary" className="flex-1" onPress={() => irPara('ligacao')}>Não responder</Button>
              </View>
            </View>
          </Card>
        )}

        {etapa === 'ligacao' && (
          <Card>
            <View className="items-center py-4">
              <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center">
                <PhoneCall size={28} color="#3A8E8C" />
              </View>
              <Text className="font-bold text-lg text-text mt-3">Guardião está te ligando</Text>
              <Text className="text-sm text-text-muted text-center mt-1">Diga sua palavra de segurança para confirmar que é você.</Text>
              <Text className="font-bold text-3xl text-text mt-3">{mm}:{ss}</Text>
              <TextInput
                className="bg-surface-muted rounded-xl px-4 py-3 w-full mt-4 text-center text-text"
                placeholder="Sua palavra de segurança"
                placeholderTextColor="#7A8085"
                value={tentativaPalavra}
                onChangeText={setTentativaPalavra}
                onSubmitEditing={verificarPalavra}
              />
              <Button className="w-full mt-3" onPress={verificarPalavra}>Confirmar</Button>
              <Text className="text-[11px] text-text-muted mt-2 text-center">
                {palavraSeguranca ? `Dica demo: a palavra é "${palavraSeguranca}"${palavraCoacao ? ` ou "${palavraCoacao}" (coação)` : ''}` : 'Defina a palavra no onboarding'}
              </Text>
            </View>
          </Card>
        )}

        {etapa === 'acionamento' && (
          <>
            <Card variante="danger">
              <View className="flex-row items-center gap-2 mb-2">
                <Siren size={20} color="#C8553D" />
                <Text className="font-bold text-text">Emergência acionada</Text>
              </View>
              <Text className="text-sm text-text-muted">Compartilhando sua localização em tempo real com seus contatos.</Text>
            </Card>
            <Mapa centro={[posicao.lat, posicao.lng]} zoom={14} altura={220}>
              <Marcador coordenada={[posicao.lat, posicao.lng]}><PinoUsuario /></Marcador>
            </Mapa>
            <Card>
              <Text className="font-medium text-text text-sm mb-2">Checklist</Text>
              {contatosSeguranca.slice(0, 5).map((c, i) => (
                <View key={c.id} className="flex-row items-center gap-2 py-1">
                  <CheckCircle2 size={16} color="#7FB685" />
                  <Text className="text-sm text-text flex-1">{c.nome} — notificado por {c.canal === 'whatsapp' ? 'WhatsApp' : c.canal === 'sms' ? 'SMS' : 'ligação'}</Text>
                </View>
              ))}
              {configCascata.acionarEmergencia && configCascata.servicosEmergencia.policia && (
                <View className="flex-row items-center gap-2 py-1">
                  <CheckCircle2 size={16} color="#7FB685" />
                  <Text className="text-sm text-text">190 (Polícia) — acionado</Text>
                </View>
              )}
            </Card>
            <Card>
              <Text className="font-medium text-text text-sm mb-1">Prévia da mensagem enviada</Text>
              <Text className="text-xs text-text-muted leading-relaxed">
                "🚨 Ana pode estar em perigo. Última localização: Rua Real da Torre, Madalena. Acompanhe em tempo real: guardiao.app/l/abc123"
              </Text>
            </Card>
            <Button variante="secondary" className="w-full" onPress={() => finalizar('Alerta cancelado pela usuária', false, 3)}>
              Cancelar — foi engano
            </Button>
          </>
        )}

        {etapa === 'encerramento' && (
          <Card variante={silencioso ? 'alert' : 'highlight'}>
            <View className="items-center py-4">
              {silencioso ? <Siren size={32} color="#E07A5F" /> : <CheckCircle2 size={36} color="#7FB685" />}
              <Text className="font-bold text-lg text-text mt-3 text-center">{resolucao}</Text>
              {silencioso && (
                <Text className="text-xs text-text-muted text-center mt-2">
                  Para quem estiver olhando, o alerta parece encerrado. Mas seus contatos já foram avisados em silêncio.
                </Text>
              )}
              <Button className="w-full mt-5" onPress={() => router.replace('/(tabs)/inicio')}>Voltar ao início</Button>
            </View>
          </Card>
        )}

        {/* Painel do apresentador */}
        <Pressable onPress={() => setPainel(!painel)} className="py-2 items-center">
          <Text className="text-xs text-secondary">{painel ? 'Ocultar' : 'Mostrar'} painel do apresentador</Text>
        </Pressable>
        {painel && etapa !== 'encerramento' && (
          <Card className="border border-secondary/30">
            <Text className="font-medium text-text text-sm mb-2">Painel do apresentador</Text>
            <View className="flex-row flex-wrap gap-2">
              {(['deteccao', 'notificacao', 'ligacao', 'acionamento'] as Etapa[]).map((e) => (
                <Button key={e} tamanho="sm" variante="secondary" onPress={() => irPara(e)}>{e}</Button>
              ))}
              <Button tamanho="sm" variante="secondary" onPress={() => finalizar('Palavra de coação — contatos avisados em silêncio', true, 3)}>
                Simular coação
              </Button>
            </View>
          </Card>
        )}
      </ScrollView>
    </View>
  )
}
