import { ScrollView, Text, View } from 'react-native'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Select, Slider, Toggle } from '../../components/Form'
import { useStore } from '../../store/useStore'
import { rotina } from '../../services'

const niveis = [
  { valor: 'tranquilo', rotulo: 'Tranquilo' },
  { valor: 'equilibrado', rotulo: 'Equilibrado' },
  { valor: 'atento', rotulo: 'Atento' },
] as const
const horas = (...l: string[]) => l.map((h) => ({ valor: h, rotulo: h }))

export default function Sensibilidade() {
  const { configCascata: c, setConfigCascata, modoViagem, setModoViagem, avisoForaDaRotina, setAvisoForaDaRotina } = useStore()
  const idx = niveis.findIndex((n) => n.valor === c.sensibilidade)
  return (
    <View className="flex-1 bg-background">
      <Header titulo="Sensibilidade do agente" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
        <Card>
          <Text className="font-medium text-text text-sm">Nível de sensibilidade</Text>
          <Slider valor={idx} onChange={(v) => setConfigCascata({ sensibilidade: niveis[v].valor })} min={0} max={2} />
          <View className="flex-row justify-between">
            {niveis.map((n) => <Text key={n.valor} className={`text-xs ${n.valor === c.sensibilidade ? 'text-primary font-semibold' : 'text-text-muted'}`}>{n.rotulo}</Text>)}
          </View>
        </Card>
        <Card>
          <View className="flex-row items-center justify-between">
            <Text className="font-medium text-text text-sm flex-1">Horários silenciosos</Text>
            <Toggle ligado={c.horarioSilencioso.ativo} onChange={(v) => setConfigCascata({ horarioSilencioso: { ...c.horarioSilencioso, ativo: v } })} rotulo="Silencioso" />
          </View>
          {c.horarioSilencioso.ativo && (
            <View className="flex-row items-center gap-2 mt-3">
              <View className="flex-1"><Select value={c.horarioSilencioso.inicio} onChange={(v) => setConfigCascata({ horarioSilencioso: { ...c.horarioSilencioso, inicio: v } })} opcoes={horas('21:00', '22:00', '23:00', '00:00')} /></View>
              <Text className="text-text-muted">até</Text>
              <View className="flex-1"><Select value={c.horarioSilencioso.fim} onChange={(v) => setConfigCascata({ horarioSilencioso: { ...c.horarioSilencioso, fim: v } })} opcoes={horas('05:00', '06:00', '07:00', '08:00')} /></View>
            </View>
          )}
        </Card>
        <Card>
          <Text className="font-medium text-text text-sm mb-2">Locais seguros</Text>
          {rotina.locais.map((l) => <Text key={l.id} className="text-xs text-text-muted py-1">📍 {l.nome} — {l.bairro}</Text>)}
        </Card>
        <Card>
          <Text className="font-medium text-text text-sm">Aviso "vou sair da rotina"</Text>
          <Text className="text-xs text-text-muted mt-1">{avisoForaDaRotina ? `Ativo: ${avisoForaDaRotina.destino} até ${avisoForaDaRotina.volta}` : 'Nenhum aviso ativo'}</Text>
          {avisoForaDaRotina && <Button_Remover onPress={() => setAvisoForaDaRotina(null)} />}
        </Card>
        <Card>
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="font-medium text-text text-sm">Modo viagem</Text>
              <Text className="text-xs text-text-muted">Desativa desvios de rotina enquanto você viaja</Text>
            </View>
            <Toggle ligado={modoViagem} onChange={setModoViagem} rotulo="Modo viagem" />
          </View>
        </Card>
      </ScrollView>
    </View>
  )
}

function Button_Remover({ onPress }: { onPress: () => void }) {
  return (
    <Text onPress={onPress} className="text-xs text-secondary mt-2 underline">Remover aviso</Text>
  )
}
