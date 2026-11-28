import { Tabs } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Home, Map, MessageCircle, User, Users } from 'lucide-react-native'

// Mesma estrutura das props do tabBar do React Navigation, tipada localmente.
interface TabBarProps {
  state: { index: number; routes: { key: string; name: string }[] }
  navigation: { navigate: (nome: string) => void }
}

const itens: { nome: string; rotulo: string; Icone: typeof Home; central?: boolean }[] = [
  { nome: 'inicio', rotulo: 'Início', Icone: Home },
  { nome: 'rede', rotulo: 'Mapa', Icone: Map },
  { nome: 'chat', rotulo: 'Chat', Icone: MessageCircle, central: true },
  { nome: 'amigos', rotulo: 'Amigos', Icone: Users },
  { nome: 'perfil', rotulo: 'Perfil', Icone: User },
]

function TabBar({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets()
  return (
    <View className="bg-surface border-t border-surface-muted" style={{ paddingBottom: Math.max(insets.bottom, 8) }}>
      <View className="flex-row items-end justify-around px-2 pt-1">
        {state.routes.map((route, i) => {
          const item = itens.find((x) => route.name === x.nome)
          if (!item) return null
          const ativo = state.index === i
          const ir = () => {
            if (!ativo) navigation.navigate(route.name)
          }
          if (item.central) {
            return (
              <Pressable
                key={route.key}
                onPress={ir}
                accessibilityLabel={item.rotulo}
                accessibilityRole="button"
                className="-mt-7 w-14 h-14 rounded-full items-center justify-center"
                style={{
                  backgroundColor: ativo ? '#2C6F6D' : '#3A8E8C',
                  shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 6,
                }}
              >
                <item.Icone size={26} color="#fff" />
              </Pressable>
            )
          }
          return (
            <Pressable
              key={route.key}
              onPress={ir}
              accessibilityLabel={item.rotulo}
              accessibilityRole="button"
              className="items-center gap-0.5 px-3 py-2 rounded-xl"
              style={{ minWidth: 56, minHeight: 44 }}
            >
              <item.Icone size={22} color={ativo ? '#3A8E8C' : '#7A8085'} />
              <Text className="text-[11px] font-medium" style={{ color: ativo ? '#3A8E8C' : '#7A8085' }}>{item.rotulo}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...(props as unknown as TabBarProps)} />}
      screenOptions={{ headerShown: false, lazy: false }}
    >
      <Tabs.Screen name="inicio" />
      <Tabs.Screen name="rede" />
      <Tabs.Screen name="chat" />
      <Tabs.Screen name="amigos" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  )
}
