import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import { Header } from '../../components/Header'

const faq = [
  ['O que é a palavra de coação?', 'Uma segunda palavra que parece encerrar o alerta, mas avisa seus contatos em silêncio — para quando alguém te obriga a fingir que está tudo bem.'],
  ['O Guardião grava minhas conversas?', 'Não. Áudio ambiente só é capturado durante um acionamento real de emergência e apenas se você ativar a opção na cascata.'],
  ['O que acontece se eu não responder?', 'A cascata avança: notificação → ligação da IA → contatos de segurança. Você ajusta os tempos em Perfil → Cascata.'],
  ['Meus amigos veem minha localização o tempo todo?', 'Só se você deixar "sempre". Você pode pausar ou compartilhar só durante trajetos e sessões "Estamos juntos".'],
  ['O que é o modo disfarce?', 'O chat vira uma ligação falsa com alguém de confiança. Útil quando você não pode falar abertamente.'],
  ['Os dados são reais?', 'Não — este é um protótipo de demonstração com dados simulados de Recife.'],
]

export default function Ajuda() {
  const [aberto, setAberto] = useState<number | null>(null)
  return (
    <View className="flex-1 bg-background">
      <Header titulo="Ajuda" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 32 }}>
        {faq.map(([p, r], i) => (
          <Pressable key={i} onPress={() => setAberto(aberto === i ? null : i)} className="bg-surface rounded-xl p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-medium text-text flex-1 pr-2">{p}</Text>
              <ChevronDown size={16} color="#7A8085" style={{ transform: [{ rotate: aberto === i ? '180deg' : '0deg' }] }} />
            </View>
            {aberto === i && <Text className="text-sm text-text-muted mt-2 leading-relaxed">{r}</Text>}
          </Pressable>
        ))}
      </ScrollView>
    </View>
  )
}
