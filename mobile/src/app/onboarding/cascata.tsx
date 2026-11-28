import { ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Bell, ChevronDown, PhoneCall, Siren } from 'lucide-react-native'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Checkbox, Select, Slider, Toggle } from '../../components/Form'
import { useStore } from '../../store/useStore'

const niveisSensibilidade = [
  { valor: 'tranquilo', rotulo: 'Tranquilo', texto: 'Reage só a mudanças grandes na rotina' },
  { valor: 'equilibrado', rotulo: 'Equilibrado', texto: 'Um meio-termo entre calma e atenção' },
  { valor: 'atento', rotulo: 'Atento', texto: 'Reage a pequenas mudanças de rota' },
] as const

const minutos = (...lista: number[]) => lista.map((m) => ({ valor: m, rotulo: `${m} min` }))
const horas = (...lista: string[]) => lista.map((h) => ({ valor: h, rotulo: h }))

export default function Cascata() {
  const { configCascata, setConfigCascata } = useStore()
  const indiceSens = niveisSensibilidade.findIndex((n) => n.valor === configCascata.sensibilidade)

  return (
    <View className="flex-1 px-6 pt-2 pb-8">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="font-bold text-2xl text-text">Como devo agir se algo mudar?</Text>
        <Text className="text-text-muted text-sm mt-1">Você controla cada etapa da reação.</Text>

        <View className="mt-5">
          <Card>
            <View className="flex-row items-start gap-3">
              <View className="w-10 h-10 rounded-full bg-primary-soft items-center justify-center">
                <Bell size={18} color="#3A8E8C" />
              </View>
              <View className="flex-1">
                <Text className="font-medium text-text text-sm">1. Notificação</Text>
                <Text className="text-xs text-text-muted mt-0.5">Te envio uma notificação perguntando se está tudo bem.</Text>
                <Select
                  rotulo="Esperar resposta por"
                  value={configCascata.esperaNotificacaoMin}
                  onChange={(v) => setConfigCascata({ esperaNotificacaoMin: Number(v) })}
                  opcoes={minutos(1, 2, 5, 10)}
                  className="mt-2"
                />
              </View>
            </View>
          </Card>
          <View className="items-center py-1"><ChevronDown size={18} color="#7A8085" /></View>

          <Card>
            <View className="flex-row items-start gap-3">
              <View className="w-10 h-10 rounded-full bg-primary-soft items-center justify-center">
                <PhoneCall size={18} color="#3A8E8C" />
              </View>
              <View className="flex-1">
                <Text className="font-medium text-text text-sm">2. Ligação da IA</Text>
                <Text className="text-xs text-text-muted mt-0.5">Uma IA te liga e pede sua palavra de segurança.</Text>
                <Select
                  rotulo="Esperar por"
                  value={configCascata.esperaLigacaoMin}
                  onChange={(v) => setConfigCascata({ esperaLigacaoMin: Number(v) })}
                  opcoes={minutos(2, 3, 5)}
                  className="mt-2"
                />
                <View className="flex-row items-center justify-between mt-3">
                  <Text className="text-sm text-text">Tentar ligar 2 vezes</Text>
                  <Toggle
                    ligado={configCascata.tentarLigarDuasVezes}
                    onChange={(v) => setConfigCascata({ tentarLigarDuasVezes: v })}
                    rotulo="Tentar ligar 2 vezes"
                  />
                </View>
              </View>
            </View>
          </Card>
          <View className="items-center py-1"><ChevronDown size={18} color="#7A8085" /></View>

          <Card>
            <View className="flex-row items-start gap-3">
              <View className="w-10 h-10 rounded-full bg-warning-soft items-center justify-center">
                <Siren size={18} color="#E07A5F" />
              </View>
              <View className="flex-1">
                <Text className="font-medium text-text text-sm">3. Acionar segurança</Text>
                <Text className="text-xs text-text-muted mt-0.5">
                  Envio sua localização em tempo real para seus contatos e, se configurado, aciono a emergência.
                </Text>
                <View className="mt-3 gap-2">
                  <Checkbox marcado={configCascata.enviarLocalizacao} onChange={(v) => setConfigCascata({ enviarLocalizacao: v })}>
                    Enviar localização em tempo real
                  </Checkbox>
                  <Checkbox marcado={configCascata.enviarAudioAmbiente} onChange={(v) => setConfigCascata({ enviarAudioAmbiente: v })}>
                    Enviar áudio ambiente (simulado)
                  </Checkbox>
                  <Checkbox marcado={configCascata.acionarEmergencia} onChange={(v) => setConfigCascata({ acionarEmergencia: v })}>
                    Acionar serviços de emergência
                  </Checkbox>
                </View>
              </View>
            </View>
          </Card>
        </View>

        <Card className="mt-5">
          <Text className="font-medium text-text text-sm">Sensibilidade do agente</Text>
          <Slider
            valor={indiceSens}
            onChange={(v) => setConfigCascata({ sensibilidade: niveisSensibilidade[v].valor })}
            min={0}
            max={2}
          />
          <View className="flex-row justify-between">
            {niveisSensibilidade.map((n) => (
              <Text key={n.valor} className={`text-xs ${n.valor === configCascata.sensibilidade ? 'text-primary font-semibold' : 'text-text-muted'}`}>
                {n.rotulo}
              </Text>
            ))}
          </View>
          <Text className="text-xs text-text-muted mt-2">{niveisSensibilidade[indiceSens].texto}</Text>
        </Card>

        <Card className="mt-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="font-medium text-text text-sm">Horários silenciosos</Text>
              <Text className="text-xs text-text-muted">Opcional. Não vale se você estiver fora de casa.</Text>
            </View>
            <Toggle
              ligado={configCascata.horarioSilencioso.ativo}
              onChange={(v) => setConfigCascata({ horarioSilencioso: { ...configCascata.horarioSilencioso, ativo: v } })}
              rotulo="Horários silenciosos"
            />
          </View>
          {configCascata.horarioSilencioso.ativo && (
            <View className="flex-row items-center gap-2 mt-3">
              <View className="flex-1">
                <Select
                  value={configCascata.horarioSilencioso.inicio}
                  onChange={(v) => setConfigCascata({ horarioSilencioso: { ...configCascata.horarioSilencioso, inicio: v } })}
                  opcoes={horas('21:00', '22:00', '23:00', '00:00')}
                />
              </View>
              <Text className="text-text-muted text-sm">até</Text>
              <View className="flex-1">
                <Select
                  value={configCascata.horarioSilencioso.fim}
                  onChange={(v) => setConfigCascata({ horarioSilencioso: { ...configCascata.horarioSilencioso, fim: v } })}
                  opcoes={horas('05:00', '06:00', '07:00', '08:00')}
                />
              </View>
            </View>
          )}
        </Card>
      </ScrollView>

      <View className="pt-4">
        <Button tamanho="lg" className="w-full" onPress={() => router.push('/onboarding/palavra')}>
          Continuar
        </Button>
      </View>
    </View>
  )
}
