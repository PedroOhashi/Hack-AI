import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Plus, QrCode, Users } from 'lucide-react-native'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Avatar } from '../../components/Avatar'
import { BottomSheet } from '../../components/BottomSheet'
import { Button } from '../../components/Button'
import { Input, Select } from '../../components/Form'
import { Mapa, Marcador } from '../../components/Mapa'
import { PinoUsuario, PinoAmigo } from '../../components/pins'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import { usuarioBase } from '../../services'
import { distanciaMetros, fmtDistancia, haQuanto, posicaoSimulada } from '../../utils'

const seloStatus: Record<string, string> = { em_casa: '🏠', em_movimento: '🚶', no_trabalho: '💼', offline: '⚫' }
const rotuloStatus: Record<string, string> = { em_casa: 'em casa', em_movimento: 'em movimento', no_trabalho: 'no trabalho', offline: 'offline' }

export default function Amigos() {
  const toast = useToast()
  const { amigos, pedidosAmizade, aceitarPedidoAmizade, recusarPedidoAmizade, adicionarAmigo, compartilhamentoLocalizacao, setCompartilhamentoLocalizacao } = useStore()
  const [adicionarAberto, setAdicionarAberto] = useState(false)
  const [codigo, setCodigo] = useState('')
  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

  const ordenados = [...amigos].sort((a, b) => distanciaMetros(a, posicao) - distanciaMetros(b, posicao))

  const adicionarPorCodigo = () => {
    if (!codigo.trim()) return
    adicionarAmigo({
      id: `am${Date.now()}`, nome: 'Novo amigo', foto: null, lat: -8.05, lng: -34.9,
      ultimaAtualizacao: new Date().toISOString(), bateria: 70, compartilhando: 'sempre', status: 'em_casa', bairro: 'Recife',
    })
    setCodigo('')
    setAdicionarAberto(false)
    toast('Pedido de amizade enviado')
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="px-4 pt-4 pb-2 flex-row items-center justify-between">
          <Text className="font-bold text-xl text-text">Amigos</Text>
          <Pressable onPress={() => setAdicionarAberto(true)} className="w-10 h-10 rounded-full bg-primary items-center justify-center" accessibilityLabel="Adicionar amigo">
            <Plus size={20} color="#fff" />
          </Pressable>
        </View>

        <View className="px-4">
          <Mapa centro={[posicao.lat, posicao.lng]} zoom={14} altura={280}>
            <Marcador coordenada={[posicao.lat, posicao.lng]}><PinoUsuario /></Marcador>
            {amigos.filter((a) => a.compartilhando !== 'pausado').map((a) => (
              <Marcador key={a.id} coordenada={[a.lat, a.lng]}>
                <PinoAmigo iniciais={a.nome.split(' ').map((p) => p[0]).slice(0, 2).join('')} cor="#5B7DB1" selo={seloStatus[a.status]} />
              </Marcador>
            ))}
          </Mapa>
        </View>

        <View className="px-4 mt-4 gap-3">
          <Button className="w-full" onPress={() => router.push('/amigos/estamos-juntos/nova')}>
            <Users size={16} color="#fff" /> Criar "Estamos juntos"
          </Button>

          {pedidosAmizade.map((p) => (
            <Card key={p.id} variante="highlight">
              <Text className="text-sm text-text"><Text className="font-bold">{p.nome}</Text> quer ser sua amiga</Text>
              <View className="flex-row gap-2 mt-2">
                <Button tamanho="sm" onPress={() => aceitarPedidoAmizade(p.id)}>Aceitar</Button>
                <Button tamanho="sm" variante="ghost" onPress={() => recusarPedidoAmizade(p.id)}>Recusar</Button>
              </View>
            </Card>
          ))}

          <Card>
            <Text className="font-medium text-text text-sm mb-1">Seu compartilhamento</Text>
            <Select
              value={compartilhamentoLocalizacao}
              onChange={(v) => setCompartilhamentoLocalizacao(v as typeof compartilhamentoLocalizacao)}
              opcoes={[
                { valor: 'sempre', rotulo: 'Sempre' },
                { valor: 'temporario', rotulo: 'Temporário' },
                { valor: 'pausado', rotulo: 'Pausado' },
              ]}
            />
          </Card>

          {ordenados.map((a) => (
            <Card key={a.id} className="flex-row items-center gap-3">
              <Avatar nome={a.nome} tamanho={40} />
              <View className="flex-1">
                <Text className="text-sm font-medium text-text">{a.nome}</Text>
                <Text className="text-[11px] text-text-muted">
                  {seloStatus[a.status]} {rotuloStatus[a.status]} · {fmtDistancia(distanciaMetros(a, posicao))} · 🔋{a.bateria}% · {haQuanto(a.ultimaAtualizacao)}
                </Text>
              </View>
              {a.compartilhando === 'pausado' && <Badge cor="neutral">pausado</Badge>}
            </Card>
          ))}
        </View>
      </ScrollView>

      <BottomSheet aberto={adicionarAberto} aoFechar={() => setAdicionarAberto(false)} titulo="Adicionar amigo">
        <Input rotulo="Código do amigo" placeholder="GUARD-XXXX" value={codigo} onChangeText={setCodigo} />
        <View className="flex-row gap-2 mt-4">
          <Button className="flex-1" onPress={adicionarPorCodigo} disabled={!codigo.trim()}>Enviar pedido</Button>
          <Button variante="secondary" className="flex-1" onPress={() => toast('Câmera para QR (simulado)')}>
            <QrCode size={15} color="#3A8E8C" /> Ler QR
          </Button>
        </View>
        <Text className="text-xs text-text-muted mt-3">Seu código: GUARD-4F7K — compartilhe para que amigos te adicionem.</Text>
      </BottomSheet>
    </View>
  )
}
