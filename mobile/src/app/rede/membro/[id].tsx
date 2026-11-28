import { useEffect, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { Header } from '../../../components/Header'
import { Card } from '../../../components/Card'
import { Badge } from '../../../components/Badge'
import { Avatar } from '../../../components/Avatar'
import { useStore } from '../../../store/useStore'
import { getOcorrencias, getUsuariosComunidade, bairros, type Ocorrencia, type UsuarioComunidade } from '../../../services'
import { haQuanto, iconesTipo, rotulosTipo } from '../../../utils'

export default function Membro() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { relatosDoUsuario, usuario } = useStore()
  const [membros, setMembros] = useState<UsuarioComunidade[]>([])
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([])
  useEffect(() => {
    getUsuariosComunidade().then(setMembros)
    getOcorrencias().then(setOcorrencias)
  }, [])

  const souEu = id === 'me'
  const membro = souEu
    ? { nome: usuario.nome || 'Ana', bairro: 'Graças', reputacao: 92, relatosFeitos: relatosDoUsuario.length, selo: 'Vizinha atenta' }
    : membros.find((m) => m.id === id)
  const relatos = souEu ? relatosDoUsuario : ocorrencias.filter((o) => o.autorId === id)

  if (!membro) return <View className="flex-1 bg-background" />

  return (
    <View className="flex-1 bg-background">
      <Header titulo={souEu ? 'Meu perfil na comunidade' : membro.nome} voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Card variante="highlight" className="items-center">
          <Avatar nome={membro.nome} tamanho={72} />
          <Text className="font-bold text-lg text-text mt-2">{membro.nome}</Text>
          <Text className="text-sm text-text-muted">{membro.bairro}</Text>
          <View className="flex-row gap-2 mt-3">
            <Badge cor="primary">{membro.selo}</Badge>
            <Badge cor="neutral">reputação {membro.reputacao}</Badge>
          </View>
          <Text className="text-xs text-text-muted mt-3">{relatos.length} relatos feitos</Text>
        </Card>
        <Text className="font-medium text-text text-sm">Relatos recentes</Text>
        {relatos.length === 0 && <Text className="text-xs text-text-muted">Nenhum relato ainda.</Text>}
        {relatos.slice(0, 10).map((o) => (
          <Card key={o.id} className="!p-3">
            <Text className="text-sm font-medium text-text">{iconesTipo[o.tipo] ?? '📍'} {rotulosTipo[o.tipo] ?? o.tipo}</Text>
            <Text className="text-xs text-text-muted mt-0.5">{bairros.find((b) => b.id === o.bairroId)?.nome} · {haQuanto(o.dataHora)}</Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  )
}
