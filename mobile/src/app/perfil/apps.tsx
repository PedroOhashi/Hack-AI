import { useEffect, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { CheckCircle2 } from 'lucide-react-native'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import { getAppsConectaveis, type AppConectavel } from '../../services'

export default function AppsPerfil() {
  const toast = useToast()
  const { appsConectados, conectarApp, desconectarApp, permissoesApps, togglePermissaoApp } = useStore()
  const [apps, setApps] = useState<AppConectavel[]>([])
  useEffect(() => { getAppsConectaveis().then(setApps) }, [])

  return (
    <View className="flex-1 bg-background">
      <Header titulo="Apps conectados" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}>
        {apps.map((app) => {
          const conectado = appsConectados.includes(app.id)
          const perms = permissoesApps[app.id] ?? app.acessa
          return (
            <Card key={app.id} variante={conectado ? 'highlight' : 'default'}>
              <View className="flex-row items-center justify-between">
                <Text className="font-medium text-text text-sm">{app.nome}</Text>
                {conectado ? <CheckCircle2 size={16} color="#2C6F6D" /> : null}
              </View>
              <Text className="text-xs text-text-muted mt-0.5">{conectado ? app.resumo : app.aprende}</Text>
              {conectado && (
                <View className="mt-2 gap-1">
                  {app.acessa.map((p) => (
                    <View key={p} className="flex-row items-center justify-between">
                      <Text className="text-xs text-text-muted flex-1">{p}</Text>
                      <Toggle ligado={perms.includes(p)} onChange={() => togglePermissaoApp(app.id, p)} rotulo={p} />
                    </View>
                  ))}
                  <View className="flex-row gap-2 mt-2">
                    <Button tamanho="sm" variante="ghost" onPress={() => toast('Sincronizado agora')}>Sincronizar</Button>
                    <Button tamanho="sm" variante="ghost" onPress={() => { desconectarApp(app.id); toast('Desconectado') }}>Desconectar</Button>
                  </View>
                </View>
              )}
              {!conectado && <Button tamanho="sm" variante="secondary" className="mt-2 self-start" onPress={() => { conectarApp(app.id); toast(`${app.nome} conectado`) }}>Conectar</Button>}
            </Card>
          )
        })}
      </ScrollView>
    </View>
  )
}
