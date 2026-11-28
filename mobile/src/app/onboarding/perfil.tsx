import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Camera } from 'lucide-react-native'
import { Button } from '../../components/Button'
import { Input } from '../../components/Form'
import { Avatar } from '../../components/Avatar'
import { useStore } from '../../store/useStore'

function mascararTelefone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export default function PerfilOnboarding() {
  const { usuario, setUsuario } = useStore()
  const [erros, setErros] = useState<Record<string, string>>({})
  const telefoneValido = usuario.telefone.replace(/\D/g, '').length >= 10

  const continuar = () => {
    const e: Record<string, string> = {}
    if (!usuario.nome.trim()) e.nome = 'Conta pra gente como te chamar'
    if (!telefoneValido) e.telefone = 'Telefone incompleto'
    setErros(e)
    if (Object.keys(e).length === 0) router.push('/onboarding/conectar-apps')
  }

  return (
    <View className="flex-1 px-6 pt-2 pb-8">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="font-bold text-2xl text-text">Sobre você</Text>
        <Text className="text-text-muted text-sm mt-1">Só o básico para eu saber quem você é.</Text>

        <View className="items-center my-6">
          <View>
            <Avatar nome={usuario.nome || 'Você'} tamanho={88} />
            <Pressable
              accessibilityLabel="Adicionar foto"
              className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-primary items-center justify-center"
              style={{ shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 }}
            >
              <Camera size={16} color="#fff" />
            </Pressable>
          </View>
        </View>

        <View className="gap-4">
          <Input
            rotulo="Nome *"
            placeholder="Como posso te chamar?"
            value={usuario.nome}
            erro={erros.nome}
            onChangeText={(t) => setUsuario({ nome: t })}
          />
          <Input
            rotulo="Telefone *"
            placeholder="(81) 99999-0000"
            inputMode="tel"
            value={usuario.telefone}
            erro={erros.telefone}
            onChangeText={(t) => setUsuario({ telefone: mascararTelefone(t) })}
          />
          <View className="pt-2">
            <Text className="text-xs text-text-muted mb-3">
              Isso ajuda o agente a aprender mais rápido (opcional)
            </Text>
            <View className="gap-4">
              <Input
                rotulo="Endereço de casa"
                placeholder="Rua, bairro..."
                value={usuario.enderecoCasa ?? ''}
                onChangeText={(t) => setUsuario({ enderecoCasa: t })}
              />
              <Input
                rotulo="Trabalho ou estudo"
                placeholder="Rua, bairro..."
                value={usuario.enderecoTrabalho ?? ''}
                onChangeText={(t) => setUsuario({ enderecoTrabalho: t })}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="pt-4">
        <Button tamanho="lg" className="w-full" onPress={continuar}>Continuar</Button>
      </View>
    </View>
  )
}
