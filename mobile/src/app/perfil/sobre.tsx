import { ScrollView, Text, View } from 'react-native'
import { Header } from '../../components/Header'
import { Logo } from '../../components/Logo'

export default function Sobre() {
  return (
    <View className="flex-1 bg-background">
      <Header titulo="Sobre" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, alignItems: 'center', paddingBottom: 32 }}>
        <Logo tamanho={80} />
        <Text className="font-bold text-xl text-text mt-4">Guardião</Text>
        <Text className="text-sm text-text-muted mt-1">v0.1.0 · protótipo de demonstração</Text>
        <Text className="text-sm text-text text-center mt-6 leading-relaxed px-4">
          Um agente pessoal de segurança que aprende sua rotina e age quando algo foge do normal —
          sempre com sua permissão e sob seu controle.
        </Text>
        <Text className="text-xs text-text-muted text-center mt-6">
          Hack-AI · Todos os dados são simulados · Feito em Recife 💚
        </Text>
      </ScrollView>
    </View>
  )
}
