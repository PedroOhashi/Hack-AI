import { Alert, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Select, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

const categorias = [
  { nome: 'Localização', amostra: 'Casa, trabalho, rotas frequentes' },
  { nome: 'Rotina', amostra: 'Horários e lugares aprendidos' },
  { nome: 'Contatos', amostra: 'Contatos de segurança e amigos' },
  { nome: 'Apps conectados', amostra: 'Resumos de uso, não conteúdo' },
  { nome: 'Áudios', amostra: 'Gravações de emergência (nunca sem acionamento)' },
  { nome: 'Conversas com o agente', amostra: 'Histórico do chat' },
  { nome: 'Relatos na comunidade', amostra: 'Alertas que você publicou' },
]

export default function Privacidade() {
  const toast = useToast()
  const { retencaoDias, setRetencaoDias, processamentoLocal, setProcessamentoLocal, resetarTudo } = useStore()

  const apagarTudo = () =>
    Alert.alert('Apagar tudo', 'Digite APAGAR para confirmar (demo: confirma direto).', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'APAGAR', style: 'destructive', onPress: () => { resetarTudo(); router.replace('/onboarding') } },
    ])

  return (
    <View className="flex-1 bg-background">
      <Header titulo="Privacidade e dados" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Card>
          <Text className="font-medium text-text text-sm mb-1">O que o Guardião guarda</Text>
          {categorias.map((c) => (
            <View key={c.nome} className="py-1.5 border-b border-surface-muted/50">
              <Text className="text-sm text-text">{c.nome}</Text>
              <Text className="text-[11px] text-text-muted">{c.amostra}</Text>
            </View>
          ))}
        </Card>
        <Card>
          <Select rotulo="Reter dados por" value={retencaoDias} onChange={(v) => setRetencaoDias(Number(v))}
            opcoes={[{ valor: 7, rotulo: '7 dias' }, { valor: 30, rotulo: '30 dias' }, { valor: 90, rotulo: '90 dias' }]} />
          <View className="flex-row items-center justify-between mt-3">
            <Text className="text-sm text-text flex-1 pr-2">Processamento local</Text>
            <Toggle ligado={processamentoLocal} onChange={setProcessamentoLocal} rotulo="Local" />
          </View>
        </Card>
        <Card>
          <Text className="font-medium text-text text-sm mb-1">Quem vê o quê</Text>
          <Text className="text-xs text-text-muted leading-relaxed">
            · Contatos: só recebem dados durante um alerta{'\n'}· Amigos: localização conforme seu compartilhamento{'\n'}· Comunidade: relatos sem identidade se anônimo
          </Text>
        </Card>
        <Button variante="secondary" className="w-full" onPress={() => toast('Exportação JSON (simulado no mobile)')}>Exportar meus dados</Button>
        <Button variante="ghost" className="w-full" onPress={() => toast('Histórico de localização apagado (simulado)')}>Apagar histórico de localização</Button>
        <Button variante="danger" className="w-full" onPress={apagarTudo}>Apagar tudo e sair</Button>
        <Text className="text-[11px] text-text-muted text-center">Conforme a LGPD, seus dados são seus. Nada sai do aparelho nesta demo.</Text>
      </ScrollView>
    </View>
  )
}
