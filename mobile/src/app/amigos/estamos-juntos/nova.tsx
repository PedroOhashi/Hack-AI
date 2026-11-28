import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Header } from '../../../components/Header'
import { Card } from '../../../components/Card'
import { Button } from '../../../components/Button'
import { Input, Select, Toggle } from '../../../components/Form'
import { Mapa, Marcador, Circulo } from '../../../components/Mapa'
import { PinoUsuario } from '../../../components/pins'
import { useStore } from '../../../store/useStore'
import { usuarioBase } from '../../../services'
import { posicaoSimulada } from '../../../utils'

export default function NovaSessao() {
  const { amigos, criarSessaoEstamosJuntos, preferenciasJuntos } = useStore()
  const [nome, setNome] = useState('Saída de hoje')
  const [raio, setRaio] = useState(300)
  const [centroMovel, setCentroMovel] = useState(false)
  const [cascata, setCascata] = useState(preferenciasJuntos.cascataSemResposta)
  const [selecionados, setSelecionados] = useState<string[]>(amigos.map((a) => a.id))
  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

  const criar = () => {
    const id = `ej${Date.now()}`
    criarSessaoEstamosJuntos({
      id, nome, membros: selecionados,
      centro: { lat: posicao.lat, lng: posicao.lng },
      raioMetros: raio, status: 'ativa',
    })
    router.replace(`/amigos/estamos-juntos/${id}`)
  }

  return (
    <View className="flex-1 bg-background">
      <Header titulo="Estamos juntos" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}>
        <Text className="text-sm text-text-muted">
          Crie um círculo seguro: o Guardião avisa quando alguém sair do raio ou não responder.
        </Text>
        <Input rotulo="Nome do rolê" value={nome} onChangeText={setNome} />

        <Card>
          <Text className="font-medium text-text text-sm mb-1">Quem participa</Text>
          {amigos.map((a) => (
            <Button
              key={a.id}
              tamanho="sm"
              variante={selecionados.includes(a.id) ? 'secondary' : 'ghost'}
              className="justify-start mt-1"
              onPress={() => setSelecionados((s) => s.includes(a.id) ? s.filter((x) => x !== a.id) : [...s, a.id])}
            >
              {selecionados.includes(a.id) ? '✓ ' : ''}{a.nome}
            </Button>
          ))}
        </Card>

        <Card>
          <Text className="font-medium text-text text-sm mb-2">Raio do círculo: {raio} m</Text>
          <View className="flex-row gap-2">
            {[100, 300, 500, 1000].map((r) => (
              <Button key={r} tamanho="sm" variante={raio === r ? 'primary' : 'secondary'} onPress={() => setRaio(r)}>{r}m</Button>
            ))}
          </View>
          <View className="mt-3">
            <Mapa centro={[posicao.lat, posicao.lng]} zoom={15} altura={180}>
              <Circulo centro={[posicao.lat, posicao.lng]} raioMetros={raio} cor="#3A8E8C" preenchimento="rgba(58,142,140,0.15)" />
              <Marcador coordenada={[posicao.lat, posicao.lng]}><PinoUsuario /></Marcador>
            </Mapa>
          </View>
          <View className="flex-row items-center justify-between mt-3">
            <Text className="text-sm text-text">Centro acompanha o grupo</Text>
            <Toggle ligado={centroMovel} onChange={setCentroMovel} rotulo="Centro móvel" />
          </View>
          <View className="flex-row items-center justify-between mt-2">
            <Text className="text-sm text-text">Iniciar cascata se não responder</Text>
            <Toggle ligado={cascata} onChange={setCascata} rotulo="Cascata automática" />
          </View>
        </Card>

        <Button tamanho="lg" className="w-full" disabled={selecionados.length === 0} onPress={criar}>
          Criar sessão
        </Button>
      </ScrollView>
    </View>
  )
}
