import { useMemo, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { AlertTriangle, LogOut, MapPin } from 'lucide-react-native'
import { Header } from '../../../components/Header'
import { Card } from '../../../components/Card'
import { Badge } from '../../../components/Badge'
import { Avatar } from '../../../components/Avatar'
import { Button } from '../../../components/Button'
import { Mapa, Marcador, Circulo } from '../../../components/Mapa'
import { PinoUsuario, PinoAmigo } from '../../../components/pins'
import { useToast } from '../../../components/Toast'
import { useStore } from '../../../store/useStore'
import { usuarioBase } from '../../../services'
import { distanciaMetros, fmtDistancia, posicaoSimulada } from '../../../utils'

const seloStatus: Record<string, string> = { em_casa: '🏠', em_movimento: '🚶', no_trabalho: '💼', offline: '⚫' }

export default function SessaoAtiva() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const toast = useToast()
  const { sessoesEstamosJuntos, amigos, encerrarSessaoEstamosJuntos } = useStore()
  const sessao = sessoesEstamosJuntos.find((s) => s.id === id)
  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)
  const [saindo, setSaindo] = useState(false)

  const membros = useMemo(() => {
    if (!sessao) return []
    return amigos
      .filter((a) => sessao.membros.includes(a.id))
      .map((a) => ({ ...a, dentro: distanciaMetros(a, sessao.centro) <= sessao.raioMetros }))
  }, [sessao, amigos])

  if (!sessao) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <Text className="text-text-muted">Sessão não encontrada.</Text>
        <Button className="mt-3" onPress={() => router.back()}>Voltar</Button>
      </View>
    )
  }

  const dentro = membros.filter((m) => m.dentro).length + (saindo ? 0 : 1)
  const total = membros.length + 1

  return (
    <View className="flex-1 bg-background">
      <Header titulo={sessao.nome} voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Card variante={dentro === total ? 'highlight' : 'alert'}>
          <Text className="font-bold text-2xl text-text text-center">{dentro} de {total}</Text>
          <Text className="text-sm text-text-muted text-center">dentro do raio {dentro === total ? '✓' : ''}</Text>
        </Card>

        <Mapa centro={[sessao.centro.lat, sessao.centro.lng]} zoom={15} altura={240}>
          <Circulo centro={[sessao.centro.lat, sessao.centro.lng]} raioMetros={sessao.raioMetros} cor="#3A8E8C" preenchimento="rgba(58,142,140,0.12)" />
          <Marcador coordenada={[posicao.lat, posicao.lng]}><PinoUsuario /></Marcador>
          {membros.map((m) => (
            <Marcador key={m.id} coordenada={[m.lat, m.lng]}>
              <PinoAmigo iniciais={m.nome.split(' ').map((p) => p[0]).slice(0, 2).join('')} cor={m.dentro ? '#5B7DB1' : '#E07A5F'} selo={seloStatus[m.status]} />
            </Marcador>
          ))}
        </Mapa>

        {membros.map((m) => (
          <Card key={m.id} className="flex-row items-center gap-3">
            <Avatar nome={m.nome} tamanho={36} />
            <View className="flex-1">
              <Text className="text-sm font-medium text-text">{m.nome}</Text>
              <Text className="text-[11px] text-text-muted">{fmtDistancia(distanciaMetros(m, sessao.centro))} do centro</Text>
            </View>
            <Badge cor={m.dentro ? 'primary' : 'warning'}>{m.dentro ? 'dentro' : 'fora do raio'}</Badge>
          </Card>
        ))}

        <Card>
          <Text className="font-medium text-text text-sm mb-1.5">Linha do tempo</Text>
          <Text className="text-xs text-text-muted">· Sessão criada agora — monitoramento ativo</Text>
          {saindo && <Text className="text-xs text-warning mt-1">· Você marcou "estou saindo" — avisamos o grupo</Text>}
        </Card>

        <View className="gap-2">
          <Button variante="secondary" className="w-full" onPress={() => { setSaindo(!saindo); toast(saindo ? 'Você voltou para o grupo' : 'Grupo avisado que você está saindo') }}>
            <LogOut size={15} color="#3A8E8C" /> {saindo ? 'Voltei!' : 'Estou saindo'}
          </Button>
          <Button variante="ghost" className="w-full" onPress={() => { encerrarSessaoEstamosJuntos(sessao.id); router.back() }}>
            Encerrar sessão
          </Button>
        </View>
      </ScrollView>
    </View>
  )
}
