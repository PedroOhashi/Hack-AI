import { ScrollView, Text, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Select, Slider, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

export default function AmigosConfig() {
  const toast = useToast()
  const { compartilhamentoLocalizacao, setCompartilhamentoLocalizacao, preferenciasJuntos: p, setPreferenciasJuntos } = useStore()
  const codigo = 'GUARD-4F7K'
  return (
    <View className="flex-1 bg-background">
      <Header titulo="Amigos e compartilhamento" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Card>
          <Text className="font-medium text-text text-sm mb-2">Compartilhamento padrão</Text>
          <Select value={compartilhamentoLocalizacao} onChange={(v) => setCompartilhamentoLocalizacao(v as typeof compartilhamentoLocalizacao)}
            opcoes={[{ valor: 'sempre', rotulo: 'Sempre' }, { valor: 'temporario', rotulo: 'Temporário' }, { valor: 'pausado', rotulo: 'Pausado' }]} />
        </Card>
        <Card className="items-center">
          <Text className="font-medium text-text text-sm">Seu código de amizade</Text>
          <Text className="font-bold text-lg text-primary mt-1">{codigo}</Text>
          <View className="mt-3"><QRCode value={codigo} size={140} color="#2F3437" backgroundColor="transparent" /></View>
          <Text className="text-xs text-text-muted mt-2" onPress={() => toast('Código copiado')}>Toque para copiar</Text>
        </Card>
        <Card>
          <Text className="font-medium text-text text-sm mb-2">Padrões do "Estamos juntos"</Text>
          <Text className="text-xs text-text-muted mb-1">Raio padrão: {p.raioPadrao} m</Text>
          <Slider valor={p.raioPadrao} onChange={(v) => setPreferenciasJuntos({ raioPadrao: v })} min={100} max={1000} passo={50} />
          <View className="flex-row items-center justify-between mt-3">
            <Text className="text-sm text-text flex-1 pr-2">Perguntar ao sair do raio</Text>
            <Toggle ligado={p.perguntarAoSair} onChange={(v) => setPreferenciasJuntos({ perguntarAoSair: v })} rotulo="Perguntar" />
          </View>
          <View className="flex-row items-center justify-between mt-2">
            <Text className="text-sm text-text flex-1 pr-2">Cascata se não responder</Text>
            <Toggle ligado={p.cascataSemResposta} onChange={(v) => setPreferenciasJuntos({ cascataSemResposta: v })} rotulo="Cascata" />
          </View>
          <View className="flex-row items-center justify-between mt-2">
            <Text className="text-sm text-text flex-1 pr-2">Avisar amigos em alerta</Text>
            <Toggle ligado={p.avisarAmigosAlerta} onChange={(v) => setPreferenciasJuntos({ avisarAmigosAlerta: v })} rotulo="Avisar" />
          </View>
        </Card>
      </ScrollView>
    </View>
  )
}
