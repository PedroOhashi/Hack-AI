import { ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Checkbox, Select, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

const min = (...l: number[]) => l.map((m) => ({ valor: m, rotulo: `${m} min` }))

export default function CascataPerfil() {
  const toast = useToast()
  const { configCascata: c, setConfigCascata } = useStore()
  const total = c.esperaNotificacaoMin + c.esperaLigacaoMin
  return (
    <View className="flex-1 bg-background">
      <Header titulo="Cascata de segurança" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Card>
          <Text className="font-medium text-text text-sm">1. Notificação</Text>
          <Select rotulo="Esperar resposta por" value={c.esperaNotificacaoMin} onChange={(v) => setConfigCascata({ esperaNotificacaoMin: Number(v) })} opcoes={min(1, 2, 5, 10)} className="mt-2" />
        </Card>
        <Card>
          <Text className="font-medium text-text text-sm">2. Ligação da IA</Text>
          <Select rotulo="Esperar por" value={c.esperaLigacaoMin} onChange={(v) => setConfigCascata({ esperaLigacaoMin: Number(v) })} opcoes={min(2, 3, 5)} className="mt-2" />
          <View className="flex-row items-center justify-between mt-3">
            <Text className="text-sm text-text">Tentar ligar 2 vezes</Text>
            <Toggle ligado={c.tentarLigarDuasVezes} onChange={(v) => setConfigCascata({ tentarLigarDuasVezes: v })} rotulo="Ligar 2x" />
          </View>
        </Card>
        <Card>
          <Text className="font-medium text-text text-sm">3. Acionamento</Text>
          <View className="mt-2 gap-2">
            <Checkbox marcado={c.enviarLocalizacao} onChange={(v) => setConfigCascata({ enviarLocalizacao: v })}>Enviar localização em tempo real</Checkbox>
            <Checkbox marcado={c.enviarAudioAmbiente} onChange={(v) => setConfigCascata({ enviarAudioAmbiente: v })}>Enviar áudio ambiente (simulado)</Checkbox>
            <Checkbox marcado={c.acionarEmergencia} onChange={(v) => setConfigCascata({ acionarEmergencia: v })}>Acionar serviços de emergência</Checkbox>
          </View>
        </Card>
        <Card variante="highlight">
          <Text className="text-sm text-text">Se você não responder, seus contatos serão avisados em <Text className="font-bold">{total} min</Text>.</Text>
        </Card>
        <Button className="w-full" onPress={() => router.push('/cascata')}>Testar minha cascata</Button>
      </ScrollView>
    </View>
  )
}
