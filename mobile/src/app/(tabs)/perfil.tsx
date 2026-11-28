import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { ChevronRight, Star } from 'lucide-react-native'
import { Card } from '../../components/Card'
import { Avatar } from '../../components/Avatar'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import { bairros } from '../../services'

const secoes = [
  { rota: '/perfil/contatos', rotulo: 'Contatos de segurança' },
  { rota: '/perfil/apps', rotulo: 'Apps conectados' },
  { rota: '/perfil/cascata', rotulo: 'Cascata de segurança' },
  { rota: '/perfil/palavras', rotulo: 'Palavras de segurança' },
  { rota: '/perfil/sensibilidade', rotulo: 'Sensibilidade do agente' },
  { rota: '/perfil/amigos', rotulo: 'Amigos e compartilhamento' },
  { rota: '/perfil/disfarce', rotulo: 'Modo disfarce' },
  { rota: '/perfil/notificacoes', rotulo: 'Notificações' },
  { rota: '/perfil/privacidade', rotulo: 'Privacidade e dados' },
  { rota: '/perfil/ajuda', rotulo: 'Ajuda' },
  { rota: '/perfil/sobre', rotulo: 'Sobre o Guardião' },
]

export default function Perfil() {
  const toast = useToast()
  const { usuario, contatosSeguranca, appsConectados, relatosDoUsuario, resetarTudo } = useStore()
  const nome = usuario.nome || 'Ana'

  const sair = () =>
    Alert.alert('Resetar demonstração', 'Isso apaga todos os dados locais e volta ao onboarding.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Resetar', style: 'destructive', onPress: () => { resetarTudo(); router.replace('/onboarding') } },
    ])

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 12 }}>
      <Pressable onPress={() => router.push('/perfil/editar')} className="flex-row items-center gap-3 pt-2">
        <Avatar nome={nome} tamanho={64} />
        <View className="flex-1">
          <Text className="font-bold text-xl text-text">{nome}</Text>
          <Text className="text-sm text-text-muted">{usuario.telefone || '(81) 99999-0000'}</Text>
          <Text className="text-xs text-secondary mt-0.5">Editar perfil</Text>
        </View>
      </Pressable>

      <Card onPress={() => router.push('/rede/membro/me')}>
        <View className="flex-row items-center gap-2">
          <Star size={16} color="#F2C14E" />
          <View className="flex-1">
            <Text className="font-medium text-text text-sm">Reputação na comunidade</Text>
            <Text className="text-xs text-text-muted">{relatosDoUsuario.length} relatos feitos</Text>
          </View>
          <Text className="font-bold text-primary">92</Text>
        </View>
      </Card>

      <Card>
        <Text className="font-medium text-text text-sm mb-1">Resumo da proteção</Text>
        <Text className="text-xs text-text-muted">
          {contatosSeguranca.length} contatos · {appsConectados.length} apps conectados · palavra definida
        </Text>
      </Card>

      <View className="gap-1">
        {secoes.map((s) => (
          <Pressable key={s.rota} onPress={() => router.push(s.rota as never)} className="bg-surface rounded-xl px-4 py-3.5 flex-row items-center">
            <Text className="flex-1 text-sm font-medium text-text">{s.rotulo}</Text>
            <ChevronRight size={16} color="#7A8085" />
          </Pressable>
        ))}
      </View>

      <View className="gap-1 mt-2">
        <Pressable onPress={() => router.push('/onboarding')} className="py-3 items-center">
          <Text className="text-sm text-secondary">Refazer configuração inicial</Text>
        </Pressable>
        <Pressable onPress={sair} className="py-3 items-center">
          <Text className="text-sm text-danger">Resetar demonstração</Text>
        </Pressable>
        <Text className="text-center text-[11px] text-text-muted">Guardião v0.1 · protótipo de demonstração</Text>
      </View>
    </ScrollView>
  )
}
