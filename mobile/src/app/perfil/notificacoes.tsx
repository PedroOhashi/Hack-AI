import { ScrollView, Text, View } from 'react-native'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Toggle } from '../../components/Form'
import { useStore } from '../../store/useStore'

const grupos: { titulo: string; itens: [string, string][] }[] = [
  { titulo: 'Segurança', itens: [['alertas', 'Alertas do agente (sempre ativo)'], ['cascata', 'Etapas da cascata'], ['checkin', 'Lembretes de check-in']] },
  { titulo: 'Comunidade', itens: [['alertasBairro', 'Alertas no meu bairro'], ['confirmacoes', 'Confirmações nos meus relatos'], ['noticias', 'Notícias da região']] },
  { titulo: 'Amigos', itens: [['amigosPerto', 'Amigos por perto'], ['estamosJuntos', 'Estamos juntos'], ['pedidos', 'Pedidos de amizade']] },
]

export default function Notificacoes() {
  const { notificacoes, setNotificacao } = useStore()
  return (
    <View className="flex-1 bg-background">
      <Header titulo="Notificações" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        {grupos.map((g) => (
          <Card key={g.titulo}>
            <Text className="font-medium text-text text-sm mb-2">{g.titulo}</Text>
            {g.itens.map(([k, r]) => {
              const travado = k === 'alertas'
              const ligado = travado ? true : notificacoes[k] ?? true
              return (
                <View key={k} className="flex-row items-center justify-between py-1.5">
                  <Text className="text-sm text-text flex-1 pr-2">{r}</Text>
                  <Toggle ligado={ligado} onChange={(v) => { if (!travado) setNotificacao(k, v) }} rotulo={r} />
                </View>
              )
            })}
          </Card>
        ))}
      </ScrollView>
    </View>
  )
}
