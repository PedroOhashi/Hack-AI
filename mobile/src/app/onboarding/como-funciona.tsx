import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Bell, HeartHandshake, PhoneCall, Siren, Sparkles } from 'lucide-react-native'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'

const cards = [
  {
    Icone: Sparkles,
    titulo: 'Um agente que aprende com você',
    texto: 'Conecte seus apps: a IA entende seus horários, rotas e lugares de costume.',
  },
  {
    Icone: HeartHandshake,
    titulo: 'Uma rede que cuida de todos',
    texto: 'Veja e reporte locais perigosos com outras pessoas da sua região.',
  },
  {
    Icone: Siren,
    titulo: 'Ação quando você mais precisa',
    texto: 'Se algo mudar bruscamente, eu te aviso, te ligo e, se você não responder, aciono quem você confia.',
    cascata: true,
  },
]

export default function ComoFunciona() {
  const [indice, setIndice] = useState(0)
  const card = cards[indice]

  return (
    <View className="flex-1 px-6 pt-4 pb-8">
      <Text className="font-bold text-2xl text-text text-center">Como o Guardião te protege</Text>

      <View className="flex-1 justify-center">
        <Card variante="highlight" className="py-8 px-6 items-center">
          <View className="w-16 h-16 rounded-full bg-surface items-center justify-center">
            <card.Icone size={30} color="#3A8E8C" />
          </View>
          <Text className="font-bold text-xl text-text mt-4 text-center">{card.titulo}</Text>
          <Text className="text-text-muted mt-2 leading-relaxed text-center">{card.texto}</Text>

          {card.cascata && (
            <View className="mt-6 gap-2 self-stretch">
              {[
                { Icone: Bell, texto: 'Notificação' },
                { Icone: PhoneCall, texto: 'Ligação da IA' },
                { Icone: Siren, texto: 'Contatos e emergência' },
              ].map((etapa, i) => (
                <View key={i} className="flex-row items-center gap-3">
                  <View className="w-9 h-9 rounded-full bg-surface items-center justify-center">
                    <etapa.Icone size={18} color="#3A8E8C" />
                  </View>
                  <Text className="text-sm font-medium text-text">{etapa.texto}</Text>
                  {i < 2 && <Text className="text-text-muted text-xs">→</Text>}
                </View>
              ))}
            </View>
          )}
        </Card>

        <View className="flex-row justify-center gap-2 mt-6">
          {cards.map((_, i) => (
            <Pressable
              key={i}
              onPress={() => setIndice(i)}
              accessibilityLabel={`Card ${i + 1}`}
              className={`h-2 rounded-full ${i === indice ? 'w-6 bg-primary' : 'w-2 bg-surface-muted'}`}
            />
          ))}
        </View>
      </View>

      {indice === cards.length - 1 ? (
        <Button tamanho="lg" className="w-full" onPress={() => router.push('/onboarding/privacidade')}>
          Entendi, continuar
        </Button>
      ) : (
        <Button tamanho="lg" className="w-full" variante="secondary" onPress={() => setIndice(indice + 1)}>
          Próximo
        </Button>
      )}
    </View>
  )
}
