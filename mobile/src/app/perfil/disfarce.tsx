import { ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input, Select } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

export default function DisfarceConfig() {
  const toast = useToast()
  const { configDisfarce, setConfigDisfarce, limparConversaChat } = useStore()
  return (
    <View className="flex-1 bg-background">
      <Header titulo="Modo disfarce" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Card>
          <View className="gap-4">
            <Select rotulo="Quem devo imitar?" value={configDisfarce.persona}
              onChange={(p) => setConfigDisfarce({ persona: p, voz: p === 'pai' || p === 'parceiro' ? 'masculina' : 'feminina' })}
              opcoes={[['mae', 'Mãe'], ['pai', 'Pai'], ['irma', 'Irmã'], ['amiga', 'Amiga'], ['parceiro', 'Parceiro(a)']].map(([v, r]) => ({ valor: v, rotulo: r }))} />
            <Input rotulo="Como você chama essa pessoa?" value={configDisfarce.nomeChamada} onChangeText={(t) => setConfigDisfarce({ nomeChamada: t })} />
            <Select rotulo="Voz" value={configDisfarce.voz} onChange={(v) => setConfigDisfarce({ voz: v as 'feminina' | 'masculina' })}
              opcoes={[{ valor: 'feminina', rotulo: 'Feminina' }, { valor: 'masculina', rotulo: 'Masculina' }]} />
            <Select rotulo="Frase de socorro" value={configDisfarce.fraseGatilho} onChange={(v) => setConfigDisfarce({ fraseGatilho: v })}
              opcoes={[{ valor: '', rotulo: 'Nenhuma' }, { valor: 'Esqueci a chave do portão', rotulo: '"Esqueci a chave do portão"' }, { valor: 'O bolo já saiu do forno', rotulo: '"O bolo já saiu do forno"' }]} />
          </View>
        </Card>
        <Card>
          <Text className="font-medium text-text text-sm mb-1">Como ativar</Text>
          <Text className="text-xs text-text-muted leading-relaxed">
            · Segure o ícone de microfone no chat por 2s{'\n'}· Toque 3× no cronômetro da chamada para socorro silencioso
          </Text>
        </Card>
        <Button className="w-full" onPress={() => router.push('/chat/disfarce')}>Praticar disfarce</Button>
        <Button variante="ghost" className="w-full" onPress={() => { limparConversaChat(); toast('Conversa apagada') }}>Limpar histórico do chat</Button>
      </ScrollView>
    </View>
  )
}
