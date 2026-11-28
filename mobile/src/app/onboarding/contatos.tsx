import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import { ArrowDown, ArrowUp, Contact, Plus, Share2, Trash2, UserPlus } from 'lucide-react-native'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Input, Select, Toggle } from '../../components/Form'
import { BottomSheet } from '../../components/BottomSheet'
import { Avatar } from '../../components/Avatar'
import { useStore, type Contato } from '../../store/useStore'
import { useToast } from '../../components/Toast'

const contatosFicticios = [
  { nome: 'Maria Ferreira', telefone: '(81) 98811-2233', relacao: 'mae' },
  { nome: 'José Ferreira', telefone: '(81) 97722-4455', relacao: 'pai' },
  { nome: 'Bia Santana', telefone: '(81) 96633-7788', relacao: 'amigo' },
  { nome: 'Lucas Andrade', telefone: '(81) 95544-1122', relacao: 'parceiro' },
  { nome: 'Carla Nogueira', telefone: '(81) 94455-8899', relacao: 'amigo' },
]

const relacoes = [
  ['mae', 'Mãe'], ['pai', 'Pai'], ['parceiro', 'Parceiro(a)'], ['amigo', 'Amigo(a)'], ['outro', 'Outro'],
]

export default function Contatos() {
  const toast = useToast()
  const { contatosSeguranca, setContatosSeguranca, configCascata, setConfigCascata } = useStore()
  const [formAberto, setFormAberto] = useState(false)
  const [importarAberto, setImportarAberto] = useState(false)
  const [form, setForm] = useState({ nome: '', telefone: '', relacao: 'mae', canal: 'whatsapp' as Contato['canal'] })
  const codigoConvite = 'GUARD-4F7K'

  const adicionar = (c?: Partial<typeof form>) => {
    const f = { ...form, ...c }
    if (!f.nome.trim() || !f.telefone.trim() || contatosSeguranca.length >= 5) return
    setContatosSeguranca([
      ...contatosSeguranca,
      { id: `c${Date.now()}`, nome: f.nome, telefone: f.telefone, relacao: f.relacao, canal: f.canal },
    ])
    setForm({ nome: '', telefone: '', relacao: 'mae', canal: 'whatsapp' })
    setFormAberto(false)
  }

  const mover = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= contatosSeguranca.length) return
    const lista = [...contatosSeguranca]
    ;[lista[i], lista[j]] = [lista[j], lista[i]]
    setContatosSeguranca(lista)
  }

  const servicos = configCascata.servicosEmergencia

  return (
    <View className="flex-1 px-6 pt-2 pb-8">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text className="font-bold text-2xl text-text">Quem você quer que a gente avise?</Text>
        <Text className="text-text-muted text-sm mt-1">
          Essas pessoas serão acionadas apenas se você não responder ao agente.
        </Text>

        <View className="flex-row gap-2 mt-5">
          <Button variante="secondary" tamanho="sm" className="flex-1" onPress={() => setImportarAberto(true)}>
            Importar do celular
          </Button>
          <Button variante="secondary" tamanho="sm" className="flex-1" onPress={() => setFormAberto(true)}>
            Adicionar manualmente
          </Button>
        </View>

        <View className="mt-4 gap-2">
          {contatosSeguranca.map((c, i) => (
            <Card key={c.id} className="!p-3 flex-row items-center gap-3">
              <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                <Text className="text-white text-xs font-bold">{i + 1}</Text>
              </View>
              <Avatar nome={c.nome} tamanho={36} />
              <View className="flex-1">
                <Text className="text-sm font-medium text-text" numberOfLines={1}>{c.nome}</Text>
                <Text className="text-xs text-text-muted">
                  {relacoes.find(([v]) => v === c.relacao)?.[1]} · {c.canal === 'whatsapp' ? 'WhatsApp' : c.canal === 'sms' ? 'SMS' : 'Ligação'}
                </Text>
              </View>
              <View>
                <Pressable onPress={() => mover(i, -1)} disabled={i === 0} className={`p-1 ${i === 0 ? 'opacity-30' : ''}`} accessibilityLabel="Subir">
                  <ArrowUp size={16} color="#7A8085" />
                </Pressable>
                <Pressable onPress={() => mover(i, 1)} disabled={i === contatosSeguranca.length - 1} className={`p-1 ${i === contatosSeguranca.length - 1 ? 'opacity-30' : ''}`} accessibilityLabel="Descer">
                  <ArrowDown size={16} color="#7A8085" />
                </Pressable>
              </View>
              <Pressable
                onPress={() => setContatosSeguranca(contatosSeguranca.filter((x) => x.id !== c.id))}
                className="p-2"
                accessibilityLabel="Remover"
              >
                <Trash2 size={16} color="#7A8085" />
              </Pressable>
            </Card>
          ))}
          {contatosSeguranca.length === 0 && (
            <Text className="text-sm text-text-muted text-center py-4">
              Adicione pelo menos 1 contato de segurança. O contato 1 é acionado primeiro.
            </Text>
          )}
        </View>

        <Card className="mt-5">
          <Text className="font-medium text-text text-sm">Serviços de emergência</Text>
          <Text className="text-xs text-text-muted mt-0.5 mb-3">
            Acionados apenas na última etapa, se nenhum contato confirmar que você está bem.
          </Text>
          <View className="gap-3">
            {([
              ['policia', 'Polícia (190)'],
              ['samu', 'SAMU (192)'],
              ['bombeiros', 'Bombeiros (193)'],
            ] as const).map(([k, rotulo]) => (
              <View key={k} className="flex-row items-center justify-between">
                <Text className="text-sm text-text">{rotulo}</Text>
                <Toggle
                  ligado={servicos[k]}
                  onChange={(v) => setConfigCascata({ servicosEmergencia: { ...servicos, [k]: v } })}
                  rotulo={rotulo}
                />
              </View>
            ))}
          </View>
        </Card>

        <Card variante="highlight" className="mt-4">
          <View className="flex-row items-start gap-3">
            <UserPlus size={20} color="#3A8E8C" style={{ marginTop: 2 }} />
            <View className="flex-1">
              <Text className="font-medium text-text text-sm">Convide seus amigos</Text>
              <Text className="text-xs text-text-muted mt-1 leading-relaxed">
                Com amigos no Guardião, vocês podem ver a localização uns dos outros e usar o
                "Estamos juntos" quando saírem em grupo.
              </Text>
              <View className="flex-row gap-2 mt-3">
                <Button tamanho="sm" variante="secondary" onPress={() => toast(`Convite copiado: ${codigoConvite}`)}>
                  {codigoConvite}
                </Button>
              </View>
              <Text className="text-[11px] text-text-muted mt-2">
                Contatos de segurança são acionados em emergência; amigos compartilham localização no dia a dia.
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>

      <View className="pt-4">
        <Button tamanho="lg" className="w-full" disabled={contatosSeguranca.length === 0} onPress={() => router.push('/onboarding/cascata')}>
          Continuar
        </Button>
      </View>

      <BottomSheet aberto={importarAberto} aoFechar={() => setImportarAberto(false)} titulo="Contatos do celular (simulado)">
        <View className="gap-1">
          {contatosFicticios
            .filter((c) => !contatosSeguranca.some((x) => x.telefone === c.telefone))
            .map((c) => (
              <View key={c.telefone} className="flex-row items-center gap-3 py-2">
                <Avatar nome={c.nome} tamanho={36} />
                <View className="flex-1">
                  <Text className="text-sm font-medium text-text">{c.nome}</Text>
                  <Text className="text-xs text-text-muted">{c.telefone}</Text>
                </View>
                <Button tamanho="sm" variante="secondary" onPress={() => { adicionar(c); toast(`${c.nome} adicionado`) }}>
                  Adicionar
                </Button>
              </View>
            ))}
        </View>
        <Button variante="ghost" className="w-full mt-4" onPress={() => setImportarAberto(false)}>Fechar</Button>
      </BottomSheet>

      <BottomSheet aberto={formAberto} aoFechar={() => setFormAberto(false)} titulo="Novo contato">
        <View className="gap-4">
          <Input rotulo="Nome" value={form.nome} onChangeText={(t) => setForm({ ...form, nome: t })} placeholder="Nome do contato" />
          <Input rotulo="Telefone" value={form.telefone} onChangeText={(t) => setForm({ ...form, telefone: t })} placeholder="(81) 99999-0000" inputMode="tel" />
          <Select rotulo="Relação" value={form.relacao} onChange={(v) => setForm({ ...form, relacao: v })}
            opcoes={relacoes.map(([v, r]) => ({ valor: v, rotulo: r }))} />
          <Select rotulo="Canal preferido" value={form.canal} onChange={(v) => setForm({ ...form, canal: v as Contato['canal'] })}
            opcoes={[{ valor: 'whatsapp', rotulo: 'WhatsApp' }, { valor: 'sms', rotulo: 'SMS' }, { valor: 'ligacao', rotulo: 'Ligação' }]} />
          <Button className="w-full" onPress={() => adicionar()} disabled={!form.nome.trim() || !form.telefone.trim()}>
            Adicionar contato
          </Button>
        </View>
      </BottomSheet>
    </View>
  )
}
