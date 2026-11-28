import { ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input } from '../../components/Form'
import { Avatar } from '../../components/Avatar'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

export default function Editar() {
  const toast = useToast()
  const { usuario, setUsuario } = useStore()
  return (
    <View className="flex-1 bg-background">
      <Header titulo="Editar perfil" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}>
        <View className="items-center"><Avatar nome={usuario.nome || 'Você'} tamanho={80} /></View>
        <Input rotulo="Nome" value={usuario.nome} onChangeText={(t) => setUsuario({ nome: t })} />
        <Input rotulo="Sobrenome" value={usuario.sobrenome} onChangeText={(t) => setUsuario({ sobrenome: t })} />
        <Input rotulo="Telefone" value={usuario.telefone} onChangeText={(t) => setUsuario({ telefone: t })} inputMode="tel" />
        <Input rotulo="E-mail" value={usuario.email ?? ''} onChangeText={(t) => setUsuario({ email: t })} />
        <Card>
          <Text className="font-medium text-text text-sm mb-3">Informações para emergência</Text>
          <View className="gap-3">
            <Input rotulo="Tipo sanguíneo" value={usuario.tipoSanguineo ?? ''} onChangeText={(t) => setUsuario({ tipoSanguineo: t })} placeholder="Ex.: O+" />
            <Input rotulo="Alergias" value={usuario.alergias ?? ''} onChangeText={(t) => setUsuario({ alergias: t })} />
            <Input rotulo="Condições de saúde" value={usuario.condicoes ?? ''} onChangeText={(t) => setUsuario({ condicoes: t })} />
          </View>
        </Card>
        <Button className="w-full" onPress={() => { toast('Perfil salvo'); router.back() }}>Salvar</Button>
      </ScrollView>
    </View>
  )
}
