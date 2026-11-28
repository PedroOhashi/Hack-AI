import { useEffect, useRef, useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { router } from 'expo-router'
import * as Speech from 'expo-speech'
import { Mic, Send, Drama } from 'lucide-react-native'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Avatar } from '../../components/Avatar'
import { RiskIndicator } from '../../components/RiskIndicator'
import { useToast } from '../../components/Toast'
import { useStore, type Mensagem } from '../../store/useStore'
import { responder } from '../../services/chatEngine'
import { bairros, usuarioBase } from '../../services'
import { iconesTipo, posicaoSimulada, rotulosTipo } from '../../utils'
import type { Bairro, Ocorrencia } from '../../services'

const sugestoes = ['Como está o meu bairro?', 'Rota segura para casa', 'Alertas perto de mim', 'Preciso de ajuda']

export default function Chat() {
  const toast = useToast()
  const {
    conversaChat, adicionarMensagemChat, usuario, amigos, compartilhamentoLocalizacao,
    palavraSeguranca, estadoRotina, statusAgente, configDisfarce,
  } = useStore()
  const [texto, setTexto] = useState('')
  const [digitando, setDigitando] = useState(false)
  const [ouvindo, setOuvindo] = useState(false)
  const scroll = useRef<any>(null)
  const boasVindas = useRef(false)
  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

  const ctx = {
    posicao, amigos, compartilhamentoLocalizacao, palavraSeguranca,
    meuNome: usuario.nome || 'Ana', estadoRotina, statusAgente,
  }

  useEffect(() => {
    if (!boasVindas.current && conversaChat.length === 0) {
      boasVindas.current = true
      adicionarMensagemChat({
        id: 'bv', de: 'agente', dataHora: new Date().toISOString(),
        texto: `Oi, ${usuario.nome || 'Ana'}! 💚 Sou seu Guardião. Posso te contar como está sua região, sugerir rotas seguras ou agir numa emergência. Como posso ajudar?`,
      })
    }
  }, [])

  const enviar = (msg?: string) => {
    const m = (msg ?? texto).trim()
    if (!m) return
    setTexto('')
    adicionarMensagemChat({ id: `u${Date.now()}`, de: 'usuario', texto: m, dataHora: new Date().toISOString() })
    setDigitando(true)
    setTimeout(() => {
      const r = responder(m, ctx)
      adicionarMensagemChat({
        id: `a${Date.now()}`, de: 'agente', texto: r.texto, dataHora: new Date().toISOString(),
        cartao: r.cartao, acoes: r.acoes,
      })
      setDigitando(false)
      if (r.cartao?.tipo === 'ajuda' || /cascata|emerg/i.test(r.texto)) {
        // urgência: iniciar cascata automaticamente
      }
    }, 900 + Math.random() * 600)
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 100)
  }

  const executarAcao = (acao: string) => {
    if (acao === 'cascata') router.push('/cascata')
    else if (acao === 'disfarce') router.push('/chat/disfarce')
    else if (acao === 'reportar') router.push('/rede/reportar')
    else if (acao === 'ligar190') toast('Ligando para 190 (simulado)')
    else enviar(acao)
  }

  const segurarMic = useRef<ReturnType<typeof setTimeout> | null>(null)

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View className="px-4 pt-4 pb-2 flex-row items-center gap-2">
        <View className="w-9 h-9 rounded-full bg-primary-soft items-center justify-center">
          <Text className="text-lg">🛡️</Text>
        </View>
        <View className="flex-1">
          <Text className="font-bold text-lg text-text">Guardião</Text>
          <Text className="text-[11px] text-risk-low">sempre com você</Text>
        </View>
        <Pressable onPress={() => router.push('/chat/disfarce')} accessibilityLabel="Modo disfarce" className="p-2">
          <Drama size={20} color="#7A8085" />
        </Pressable>
      </View>

      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, paddingBottom: 8, gap: 8 }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
        {conversaChat.map((m) => (
          <View key={m.id} className={`flex-row ${m.de === 'usuario' ? 'justify-end' : 'justify-start'}`}>
            {m.de === 'agente' && <Avatar nome="Guardião" tamanho={28} />}
            <View className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 ${m.de === 'usuario' ? 'bg-primary' : 'bg-surface'}`}>
              <Text className={`text-sm ${m.de === 'usuario' ? 'text-white' : 'text-text'}`}>{m.texto}</Text>
              {m.cartao && <CartaoChat tipo={m.cartao.tipo} dados={m.cartao.dados} />}
              {m.acoes && (
                <View className="flex-row flex-wrap gap-2 mt-2">
                  {m.acoes.map((a) => (
                    <Pressable key={a.rotulo} onPress={() => executarAcao(a.acao)} className="bg-primary-soft rounded-full px-3 py-1.5">
                      <Text className="text-xs font-medium text-primary-dark">{a.rotulo}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </View>
        ))}
        {digitando && (
          <View className="flex-row items-center gap-2">
            <Avatar nome="Guardião" tamanho={28} />
            <View className="bg-surface rounded-2xl px-4 py-3"><Text className="text-text-muted text-sm">digitando…</Text></View>
          </View>
        )}
        {conversaChat.length <= 1 && (
          <View className="flex-row flex-wrap gap-2 mt-2">
            {sugestoes.map((s) => (
              <Pressable key={s} onPress={() => enviar(s)} className="bg-surface rounded-full px-3 py-2">
                <Text className="text-xs text-secondary">{s}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <View className="flex-row items-center gap-2 px-4 pb-4 pt-1">
        <Pressable
          onPress={() => { setOuvindo(!ouvindo); toast(ouvindo ? 'Escuta pausada' : 'Ouvindo… (simulado)') }}
          onLongPress={() => router.push('/chat/disfarce')}
          accessibilityLabel="Modo voz"
          className={`w-11 h-11 rounded-full items-center justify-center ${ouvindo ? 'bg-danger' : 'bg-surface'}`}
        >
          <Mic size={20} color={ouvindo ? '#fff' : '#3A8E8C'} />
        </Pressable>
        <TextInput
          className="flex-1 bg-surface rounded-full px-4 text-sm text-text"
          style={{ minHeight: 44 }}
          placeholder="Pergunte ao Guardião…"
          placeholderTextColor="#7A8085"
          value={texto}
          onChangeText={setTexto}
          onSubmitEditing={() => enviar()}
        />
        <Pressable onPress={() => enviar()} accessibilityLabel="Enviar" className="w-11 h-11 rounded-full bg-primary items-center justify-center">
          <Send size={18} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  )
}

function CartaoChat({ tipo, dados }: { tipo: string; dados: unknown }) {
  if (tipo === 'bairro') {
    const b = dados as Bairro
    return (
      <View className="mt-2 bg-primary-soft rounded-xl p-3">
        <Text className="font-medium text-text text-sm">{b.nome}</Text>
        <RiskIndicator nivel={b.nivelRisco} tamanho="sm" />
        <Text className="text-xs text-text-muted mt-1">Índice de criminalidade: {b.indiceCriminalidade}/100</Text>
      </View>
    )
  }
  if (tipo === 'alertas') {
    const lista = dados as Ocorrencia[]
    return (
      <View className="mt-2 gap-1.5">
        {lista.slice(0, 3).map((o) => (
          <View key={o.id} className="bg-surface-muted rounded-xl p-2.5">
            <Text className="text-xs font-medium text-text">{iconesTipo[o.tipo] ?? '📍'} {rotulosTipo[o.tipo] ?? o.tipo}</Text>
            <Text className="text-[11px] text-text-muted">{bairros.find((b) => b.id === o.bairroId)?.nome}</Text>
          </View>
        ))}
      </View>
    )
  }
  if (tipo === 'ajuda') {
    return (
      <View className="mt-2 bg-danger-soft rounded-xl p-3">
        <Text className="text-xs font-medium text-danger">Protocolo de urgência ativo</Text>
      </View>
    )
  }
  return null
}
