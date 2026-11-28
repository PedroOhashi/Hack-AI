import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import Svg, { Circle, Path } from 'react-native-svg'
import { Bell, MapPin, PhoneCall, RefreshCcw, Check } from 'lucide-react-native'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { useStore } from '../../store/useStore'
import appsJson from '../../data/apps-conectaveis.json'

const permissoes = [
  { Icone: Bell, nome: 'Notificações' },
  { Icone: MapPin, nome: 'Localização sempre' },
  { Icone: PhoneCall, nome: 'Chamadas' },
  { Icone: RefreshCcw, nome: 'Rodar em segundo plano' },
]

export default function Concluido() {
  const { usuario, appsConectados, contatosSeguranca, configCascata, concluirOnboarding } = useStore()
  const [permitidas, setPermitidas] = useState<string[]>([])

  const nome = usuario.nome || 'Ana'
  const appsNomes = (appsJson as { id: string; nome: string }[])
    .filter((a) => appsConectados.includes(a.id))
    .map((a) => a.nome)

  const finalizar = (demo: boolean) => {
    concluirOnboarding(demo)
    router.replace('/(tabs)/inicio')
  }

  return (
    <View className="flex-1 px-6 pt-8 pb-8">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="items-center">
          <Svg viewBox="0 0 64 64" width={96} height={96}>
            <Circle cx="32" cy="32" r="28" fill="#E3F1F0" />
            <Path d="M20 33l8 8 16-16" fill="none" stroke="#3A8E8C" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </View>

        <Text className="font-bold text-2xl text-text mt-4 text-center">Tudo pronto, {nome}!</Text>
        <Text className="text-text-muted text-sm mt-2 text-center leading-relaxed">
          Nos próximos <Text className="font-bold">7 dias</Text> vou observar sua rotina para aprender o que é normal
          para você. Durante esse período, só vou agir se você apertar o botão de pânico.
        </Text>

        <Card className="w-full mt-6">
          <Text className="font-medium text-text text-sm mb-2">Resumo da configuração</Text>
          <View className="flex-row flex-wrap gap-1.5">
            {appsNomes.length > 0
              ? appsNomes.map((n) => <Badge key={n} cor="primary">{n}</Badge>)
              : <Text className="text-xs text-text-muted">Nenhum app conectado</Text>}
          </View>
          <Text className="text-xs text-text-muted mt-3">
            {contatosSeguranca.length} contato(s) de segurança · notificação {configCascata.esperaNotificacaoMin} min →
            ligação {configCascata.esperaLigacaoMin} min → contatos
          </Text>
        </Card>

        <Card className="w-full mt-3">
          <Text className="font-medium text-text text-sm mb-2">Permissões do sistema</Text>
          <View className="gap-2">
            {permissoes.map(({ Icone, nome }) => {
              const ok = permitidas.includes(nome)
              return (
                <View key={nome} className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <Icone size={16} color="#7A8085" />
                    <Text className="text-sm text-text">{nome}</Text>
                  </View>
                  {ok ? (
                    <Badge cor="primary">✓ Permitido</Badge>
                  ) : (
                    <Button tamanho="sm" variante="secondary" onPress={() => setPermitidas((p) => [...p, nome])}>
                      Permitir
                    </Button>
                  )}
                </View>
              )
            })}
          </View>
        </Card>
      </ScrollView>

      <View className="pt-4 gap-1">
        <Button tamanho="lg" className="w-full" onPress={() => finalizar(false)}>
          Ir para o início
        </Button>
        <Pressable onPress={() => finalizar(true)} className="py-3 min-h-[44px] items-center">
          <Text className="text-xs text-text-muted">Pular aprendizado (modo demonstração)</Text>
        </Pressable>
      </View>
    </View>
  )
}
