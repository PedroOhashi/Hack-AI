import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

export default function Palavras() {
  const toast = useToast()
  const { palavraSeguranca, palavraCoacao, setPalavras } = useStore()
  const [atual, setAtual] = useState('')
  const [nova, setNova] = useState('')
  const [novaCoacao, setNovaCoacao] = useState(palavraCoacao)
  const [treino, setTreino] = useState('')
  const [resultadoTreino, setResultadoTreino] = useState('')

  const salvar = () => {
    if (atual.trim().toLowerCase() !== palavraSeguranca.toLowerCase())
      return toast('Diga a palavra atual para alterar')
    if (!nova.trim()) return toast('Escolha a nova palavra')
    setPalavras(nova.trim(), novaCoacao.trim())
    toast('Palavras atualizadas')
    setAtual(''); setNova('')
  }

  const treinar = () =>
    setResultadoTreino(
      treino.trim().toLowerCase() === palavraSeguranca.toLowerCase()
        ? '✅ Correto! O alerta seria encerrado.'
        : palavraCoacao && treino.trim().toLowerCase() === palavraCoacao.toLowerCase()
          ? '⚠️ Essa é a palavra de coação — o Guardião agiria em silêncio.'
          : '❌ Palavra errada — a cascata continuaria.'
    )

  return (
    <View className="flex-1 bg-background">
      <Header titulo="Palavras de segurança" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Card>
          <Text className="font-medium text-text text-sm mb-3">Alterar palavra</Text>
          <View className="gap-3">
            <Input rotulo="Palavra atual" value={atual} onChangeText={setAtual} />
            <Input rotulo="Nova palavra" value={nova} onChangeText={setNova} />
            <Input rotulo="Palavra de coação" value={novaCoacao} onChangeText={setNovaCoacao} />
            <Button className="w-full" onPress={salvar}>Salvar alteração</Button>
          </View>
        </Card>
        <Card variante="highlight">
          <Text className="font-medium text-text text-sm mb-1">Treinar</Text>
          <Text className="text-xs text-text-muted mb-3">Simule a ligação do agente: ele pede sua palavra, você responde.</Text>
          <Input rotulo="Diga sua palavra" value={treino} onChangeText={setTreino} />
          <Button tamanho="sm" variante="secondary" className="mt-3 self-start" onPress={treinar}>Verificar</Button>
          {!!resultadoTreino && <Text className="text-sm text-text mt-3">{resultadoTreino}</Text>}
        </Card>
      </ScrollView>
    </View>
  )
}
