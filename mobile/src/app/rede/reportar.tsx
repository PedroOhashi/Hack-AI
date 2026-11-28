import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input, Select, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import { bairros, usuarioBase } from '../../services'
import { iconesTipo, rotulosTipo, tiposPorCategoria, posicaoSimulada } from '../../utils'

export default function Reportar() {
  const toast = useToast()
  const { adicionarRelato } = useStore()
  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)
  const [tipo, setTipo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [bairroId, setBairroId] = useState('gracas')
  const [anonimo, setAnonimo] = useState(false)

  const publicar = () => {
    adicionarRelato({
      id: `rp${Date.now()}`, categoria: 'seguranca', tipo,
      descricao: descricao || rotulosTipo[tipo] || 'Alerta',
      lat: posicao.lat, lng: posicao.lng, bairroId,
      dataHora: new Date().toISOString(), expiraEm: null, status: 'ativo',
      autorId: 'usuario', anonimo, confirmacoes: 0, negacoes: 0, uteis: 0, comentarios: [],
    })
    toast('Alerta publicado no mapa')
    router.back()
  }

  return (
    <View className="flex-1 bg-background">
      <Header titulo="Reportar ocorrência" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}>
        <Text className="text-sm text-text-muted">Sua posição atual será usada como local do alerta.</Text>
        {tiposPorCategoria.map((c) => (
          <Card key={c.categoria}>
            <Text className="font-medium text-text text-sm mb-2">{c.rotulo}</Text>
            <View className="flex-row flex-wrap gap-2">
              {c.tipos.map((t) => (
                <Pressable key={t} onPress={() => setTipo(t)} className={`px-3 py-2 rounded-full flex-row items-center gap-1.5 ${tipo === t ? 'bg-primary' : 'bg-surface-muted'}`}>
                  <Text>{iconesTipo[t] ?? '📍'}</Text>
                  <Text className={`text-xs font-medium ${tipo === t ? 'text-white' : 'text-text'}`}>{rotulosTipo[t] ?? t}</Text>
                </Pressable>
              ))}
            </View>
          </Card>
        ))}
        <Select rotulo="Bairro" value={bairroId} onChange={setBairroId} opcoes={bairros.map((b) => ({ valor: b.id, rotulo: b.nome }))} />
        <Input rotulo="Descrição (opcional)" placeholder="Conte o que aconteceu…" value={descricao} onChangeText={setDescricao} />
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-text flex-1 pr-3">Publicar anonimamente</Text>
          <Toggle ligado={anonimo} onChange={setAnonimo} rotulo="Anônimo" />
        </View>
        <Button tamanho="lg" className="w-full" disabled={!tipo} onPress={publicar}>Publicar alerta</Button>
      </ScrollView>
    </View>
  )
}
