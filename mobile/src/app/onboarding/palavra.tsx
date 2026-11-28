import { useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Speech from 'expo-speech'
import { Drama, KeyRound, Volume2 } from 'lucide-react-native'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Input, Select } from '../../components/Form'
import { useStore } from '../../store/useStore'

const personas = [
  ['mae', 'Mãe'], ['pai', 'Pai'], ['irma', 'Irmã'], ['amiga', 'Amiga'], ['parceiro', 'Parceiro(a)'],
]
const sugestoesFrase = ['Esqueci a chave do portão', 'O bolo já saiu do forno', 'Avisa a tia que chego tarde']

export default function Palavra() {
  const { palavraSeguranca, palavraCoacao, setPalavras, configDisfarce, setConfigDisfarce } = useStore()
  const [seguranca, setSeguranca] = useState(palavraSeguranca)
  const [confirma, setConfirma] = useState(palavraSeguranca)
  const [coacao, setCoacao] = useState(palavraCoacao)
  const [erro, setErro] = useState('')

  const ouvirExemplo = () => {
    Speech.speak('Oi, filha! Tudo bem? Onde você está?', { language: 'pt-BR' })
  }

  const continuar = () => {
    if (!seguranca.trim()) return setErro('Escolha uma palavra de segurança')
    if (seguranca.trim() !== confirma.trim()) return setErro('A confirmação não confere')
    if (coacao.trim() && coacao.trim() === seguranca.trim())
      return setErro('As duas palavras precisam ser diferentes')
    setPalavras(seguranca.trim(), coacao.trim())
    router.push('/onboarding/concluido')
  }

  return (
    <View className="flex-1 px-6 pt-2 pb-8">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="font-bold text-2xl text-text">Palavra de segurança</Text>
        <Text className="text-text-muted text-sm mt-1">
          Quando a IA ligar, ela vai pedir essa palavra para confirmar que é você e que está tudo bem.
        </Text>

        <View className="mt-5 gap-4">
          <Input rotulo="Palavra de segurança" placeholder="Ex.: jabuticaba" value={seguranca} onChangeText={setSeguranca} />
          <Input rotulo="Confirme a palavra" placeholder="Repita a palavra" value={confirma} onChangeText={setConfirma} />
          <Text className="text-xs text-text-muted">Escolha algo fácil de lembrar e difícil de adivinhar.</Text>

          <Input rotulo="Palavra de coação (opcional)" placeholder="Ex.: brigadeiro" value={coacao} onChangeText={setCoacao} />
          <Text className="text-xs text-text-muted leading-relaxed">
            Se você estiver sendo forçado(a) a dizer que está bem, use esta palavra. Vou parecer
            encerrar o alerta, mas avisarei seus contatos em silêncio.
          </Text>
          {!!erro && <Text className="text-sm text-danger">{erro}</Text>}
        </View>

        <Card variante="highlight" className="mt-5">
          <View className="flex-row items-start gap-3">
            <Drama size={20} color="#3A8E8C" style={{ marginTop: 2 }} />
            <View className="flex-1">
              <Text className="font-medium text-text text-sm">Modo disfarce do chat</Text>
              <Text className="text-xs text-text-muted mt-1 leading-relaxed">
                Se você estiver em perigo e não puder falar abertamente, finja que está ligando para
                alguém de confiança. Eu vou entender e responder como essa pessoa, com a voz dela.
              </Text>
              <View className="gap-4 mt-4">
                <Select
                  rotulo="Quem devo imitar?"
                  value={configDisfarce.persona}
                  onChange={(p) => setConfigDisfarce({ persona: p, voz: p === 'pai' || p === 'parceiro' ? 'masculina' : 'feminina' })}
                  opcoes={personas.map(([v, r]) => ({ valor: v, rotulo: r }))}
                />
                <Input
                  rotulo="Como você chama essa pessoa?"
                  placeholder='Ex.: "mãe", "mainha", "Dona Fátima"'
                  value={configDisfarce.nomeChamada}
                  onChangeText={(t) => setConfigDisfarce({ nomeChamada: t })}
                />
                <View className="flex-row items-end gap-2">
                  <View className="flex-1">
                    <Select
                      rotulo="Voz"
                      value={configDisfarce.voz}
                      onChange={(v) => setConfigDisfarce({ voz: v as 'feminina' | 'masculina' })}
                      opcoes={[{ valor: 'feminina', rotulo: 'Feminina' }, { valor: 'masculina', rotulo: 'Masculina' }]}
                    />
                  </View>
                  <Button variante="secondary" tamanho="sm" onPress={ouvirExemplo}>Ouvir exemplo</Button>
                </View>
                <Select
                  rotulo="Frase de socorro disfarçada (opcional)"
                  value={configDisfarce.fraseGatilho}
                  onChange={(v) => setConfigDisfarce({ fraseGatilho: v })}
                  opcoes={[{ valor: '', rotulo: 'Nenhuma' }, ...sugestoesFrase.map((f) => ({ valor: f, rotulo: `"${f}"` }))]}
                />
                <Text className="text-[11px] text-text-muted">
                  Se você disser essa frase durante o disfarce, aciono a cascata em silêncio.
                </Text>
              </View>
            </View>
          </View>
        </Card>
      </ScrollView>

      <View className="pt-4">
        <Button tamanho="lg" className="w-full" onPress={continuar}>Continuar</Button>
      </View>
    </View>
  )
}
