import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Eye, Hand, Lock, Trash2 } from 'lucide-react-native'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Form'
import { BottomSheet } from '../../components/BottomSheet'

const itens = [
  { Icone: Hand, texto: 'Você escolhe quais apps conectar e pode desconectar quando quiser.' },
  { Icone: Lock, texto: 'Seus dados são usados apenas para sua segurança, nunca vendidos.' },
  { Icone: Eye, texto: 'Você pode ver tudo o que o agente aprendeu sobre você.' },
  { Icone: Trash2, texto: 'Você pode apagar todos os seus dados a qualquer momento.' },
]

export default function Privacidade() {
  const [concordo, setConcordo] = useState(false)
  const [termos, setTermos] = useState(false)

  return (
    <View className="flex-1 px-6 pt-2 pb-8">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="font-bold text-2xl text-text">Seus dados, suas regras</Text>

        <View className="mt-6 gap-4">
          {itens.map((item, i) => (
            <View key={i} className="flex-row items-start gap-3">
              <View className="w-10 h-10 rounded-full bg-primary-soft items-center justify-center">
                <item.Icone size={20} color="#3A8E8C" />
              </View>
              <Text className="text-sm text-text flex-1 pt-2">{item.texto}</Text>
            </View>
          ))}
        </View>

        <Pressable onPress={() => setTermos(true)} className="mt-6 self-start min-h-[44px] justify-center">
          <Text className="text-sm text-secondary">Ler termos completos</Text>
        </Pressable>
      </ScrollView>

      <View className="pt-4 gap-4">
        <Checkbox marcado={concordo} onChange={setConcordo}>
          Li e concordo em compartilhar os dados que eu escolher com o Guardião.
        </Checkbox>
        <Button tamanho="lg" className="w-full" disabled={!concordo} onPress={() => router.push('/onboarding/perfil')}>
          Continuar
        </Button>
      </View>

      <BottomSheet aberto={termos} aoFechar={() => setTermos(false)} titulo="Termos de uso (exemplo)">
        <View className="gap-3">
          <Text className="text-sm text-text-muted leading-relaxed">
            Este é um texto de exemplo em conformidade com a LGPD (Lei Geral de Proteção de Dados,
            Lei nº 13.709/2018). Em um produto real, aqui estariam os termos completos.
          </Text>
          <Text className="text-sm text-text-muted leading-relaxed">
            O Guardião coleta apenas os dados que você autorizar, com a finalidade exclusiva de
            proteger sua segurança pessoal. Você é o titular dos seus dados e pode revogar
            consentimentos, solicitar acesso, correção ou exclusão a qualquer momento.
          </Text>
          <Text className="text-sm text-text-muted leading-relaxed">
            Nenhum dado é vendido ou compartilhado com terceiros para fins comerciais. Dados de
            localização e rotina são usados apenas pelo agente de IA para detectar situações fora
            do seu padrão.
          </Text>
        </View>
      </BottomSheet>
    </View>
  )
}
