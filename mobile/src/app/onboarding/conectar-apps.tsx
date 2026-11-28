import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import {
  Calendar, Car, Check, CheckCircle2, HeartPulse, Map, MapPin,
  MessageCircle, Navigation, ShieldCheck, Users, X,
} from 'lucide-react-native'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { BottomSheet } from '../../components/BottomSheet'
import { getAppsConectaveis, type AppConectavel } from '../../services'
import { useStore } from '../../store/useStore'
import { useToast } from '../../components/Toast'

const icones: Record<string, typeof MapPin> = {
  MapPin, Map, Navigation, Car, Calendar, MessageCircle, HeartPulse, Users,
}

type Fase = 'autorizar' | 'conectando' | 'analisando'

export default function ConectarApps() {
  const toast = useToast()
  const { appsConectados, conectarApp, desconectarApp } = useStore()
  const [apps, setApps] = useState<AppConectavel[]>([])
  const [selecionado, setSelecionado] = useState<AppConectavel | null>(null)
  const [fase, setFase] = useState<Fase>('autorizar')
  const [avisoLocalizacao, setAvisoLocalizacao] = useState(false)

  useEffect(() => {
    getAppsConectaveis().then(setApps)
  }, [])

  const pontos = apps
    .filter((a) => appsConectados.includes(a.id))
    .reduce((s, a) => s + a.pontos, 0)

  const textoConhecimento =
    pontos <= 30
      ? 'O agente ainda sabe pouco sobre você'
      : pontos <= 70
        ? 'Bom começo! O agente já entende parte da sua rotina'
        : 'Ótimo! O agente terá uma visão completa da sua rotina'

  const autorizar = () => {
    if (!selecionado) return
    setFase('conectando')
    setTimeout(() => setFase('analisando'), 1500)
    setTimeout(() => {
      conectarApp(selecionado.id)
      setSelecionado(null)
      setFase('autorizar')
      toast(`${selecionado.nome} conectado`)
    }, 3000)
  }

  const avancar = () => {
    if (!appsConectados.includes('localizacao')) {
      setAvisoLocalizacao(true)
      return
    }
    router.push('/onboarding/contatos')
  }

  return (
    <View className="flex-1 px-6 pt-2 pb-8">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="font-bold text-2xl text-text">Conecte seus aplicativos</Text>
        <Text className="text-text-muted text-sm mt-1">
          Quanto mais informações você compartilhar, melhor o agente entende sua rotina. Tudo é opcional.
        </Text>

        <Card variante="highlight" className="mt-5">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5">
              <ShieldCheck size={16} color="#3A8E8C" />
              <Text className="font-medium text-text text-sm">Conhecimento do agente</Text>
            </View>
            <Text className="font-semibold text-primary-dark">{pontos}%</Text>
          </View>
          <View className="h-2 rounded-full bg-surface mt-2 overflow-hidden">
            <View className="h-full bg-primary rounded-full" style={{ width: `${pontos}%` }} />
          </View>
          <Text className="text-xs text-text-muted mt-2">{textoConhecimento}</Text>
        </Card>

        <View className="mt-4 gap-3">
          {apps.map((app) => {
            const Icone = icones[app.icone] ?? MapPin
            const conectado = appsConectados.includes(app.id)
            return (
              <Card key={app.id} variante={conectado ? 'highlight' : 'default'}>
                <View className="flex-row items-start gap-3">
                  <View className="w-11 h-11 rounded-xl items-center justify-center" style={{ backgroundColor: `${app.cor}18` }}>
                    <Icone size={22} color={app.cor} />
                  </View>
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2 flex-wrap">
                      <Text className="font-medium text-text text-sm">{app.nome}</Text>
                      {app.recomendado && !conectado && <Badge cor="primary">Recomendado</Badge>}
                    </View>
                    {conectado ? (
                      <>
                        <View className="flex-row items-center gap-1 mt-0.5">
                          <CheckCircle2 size={13} color="#2C6F6D" />
                          <Text className="text-xs text-primary-dark">Conectado</Text>
                        </View>
                        <Text className="text-xs text-text-muted mt-1">{app.resumo}</Text>
                        <Pressable onPress={() => desconectarApp(app.id)} className="min-h-[32px] justify-center">
                          <Text className="text-xs text-text-muted underline">Desconectar</Text>
                        </Pressable>
                      </>
                    ) : (
                      <>
                        <Text className="text-xs text-text-muted mt-0.5">{app.aprende}</Text>
                        <Button tamanho="sm" variante="secondary" className="mt-2 self-start" onPress={() => { setSelecionado(app); setFase('autorizar') }}>
                          Conectar
                        </Button>
                      </>
                    )}
                  </View>
                </View>
              </Card>
            )
          })}
        </View>
      </ScrollView>

      <View className="pt-4 gap-2">
        <Button tamanho="lg" className="w-full" onPress={avancar}>Continuar</Button>
        <Pressable onPress={() => router.push('/onboarding/contatos')} className="py-2 min-h-[44px] items-center">
          <Text className="text-sm text-text-muted">Pular por agora</Text>
        </Pressable>
      </View>

      <BottomSheet
        aberto={!!selecionado}
        aoFechar={() => fase === 'autorizar' && setSelecionado(null)}
        titulo={fase === 'autorizar' ? 'Autorizar acesso' : selecionado?.nome}
      >
        {selecionado && fase === 'autorizar' && (
          <View>
            <Text className="text-sm text-text">
              O <Text className="font-bold">Guardião</Text> quer acessar sua conta do <Text className="font-bold">{selecionado.nome}</Text>
            </Text>
            <Text className="text-xs font-medium text-text-muted mt-4 mb-1.5">Será acessado:</Text>
            <View className="gap-1.5">
              {selecionado.acessa.map((a) => (
                <View key={a} className="flex-row items-center gap-2">
                  <Check size={15} color="#3A8E8C" />
                  <Text className="text-sm text-text flex-1">{a}</Text>
                </View>
              ))}
            </View>
            <Text className="text-xs font-medium text-text-muted mt-4 mb-1.5">Não será acessado:</Text>
            <View className="gap-1.5">
              {selecionado.naoAcessa.map((a) => (
                <View key={a} className="flex-row items-center gap-2">
                  <X size={15} color="#C8553D" />
                  <Text className="text-sm text-text-muted flex-1">{a}</Text>
                </View>
              ))}
            </View>
            <View className="flex-row gap-3 mt-6">
              <Button variante="ghost" className="flex-1" onPress={() => setSelecionado(null)}>Cancelar</Button>
              <Button className="flex-1" onPress={autorizar}>Autorizar</Button>
            </View>
          </View>
        )}
        {selecionado && fase !== 'autorizar' && (
          <View className="py-10 items-center gap-4">
            <ActivityIndicator size="large" color="#3A8E8C" />
            <Text className="text-sm text-text">
              {fase === 'conectando' ? `Conectando ao ${selecionado.nome}…` : 'Analisando seus dados…'}
            </Text>
          </View>
        )}
      </BottomSheet>

      <BottomSheet aberto={avisoLocalizacao} aoFechar={() => setAvisoLocalizacao(false)} titulo="Quase lá!">
        <Text className="text-sm text-text-muted leading-relaxed">
          Sem a <Text className="font-bold">localização do celular</Text>, o agente não consegue perceber quando você
          sai da rota ou muda de rotina. É a conexão mais importante para sua segurança.
        </Text>
        <View className="gap-2 mt-5">
          <Button
            onPress={() => {
              setAvisoLocalizacao(false)
              const app = apps.find((a) => a.id === 'localizacao')
              if (app) setSelecionado(app)
            }}
          >
            Conectar localização
          </Button>
          <Button variante="ghost" onPress={() => { setAvisoLocalizacao(false); router.push('/onboarding/contatos') }}>
            Avançar mesmo assim
          </Button>
        </View>
      </BottomSheet>
    </View>
  )
}
