import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react-native'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Input, Select, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore, type Contato } from '../../store/useStore'

export default function ContatosPerfil() {
  const toast = useToast()
  const { contatosSeguranca, setContatosSeguranca, atualizarContato, confirmarConviteContato, configCascata, setConfigCascata } = useStore()
  const [formAberto, setFormAberto] = useState(false)
  const [form, setForm] = useState({ nome: '', telefone: '', relacao: 'mae', canal: 'whatsapp' as Contato['canal'] })
  const servicos = configCascata.servicosEmergencia

  const mover = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= contatosSeguranca.length) return
    const lista = [...contatosSeguranca]
    ;[lista[i], lista[j]] = [lista[j], lista[i]]
    setContatosSeguranca(lista)
  }

  return (
    <View className="flex-1 bg-background">
      <Header titulo="Contatos de segurança" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}>
        <Button variante="secondary" className="self-start" onPress={() => setFormAberto(true)}>+ Adicionar contato</Button>
        {contatosSeguranca.map((c, i) => (
          <Card key={c.id} className="!p-3 flex-row items-center gap-3">
            <View className="w-6 h-6 rounded-full bg-primary items-center justify-center"><Text className="text-white text-xs font-bold">{i + 1}</Text></View>
            <Avatar nome={c.nome} tamanho={36} />
            <View className="flex-1">
              <Text className="text-sm font-medium text-text" numberOfLines={1}>{c.nome}</Text>
              <Text className="text-[11px] text-text-muted">{c.telefone} · {c.canal}</Text>
              {(c as { status?: string }).status === 'pendente' ? (
                <Pressable onPress={() => confirmarConviteContato(c.id)}>
                  <Badge cor="warning">Convite pendente · simular aceite</Badge>
                </Pressable>
              ) : <Badge cor="primary">Confirmado</Badge>}
            </View>
            <View>
              <Pressable onPress={() => mover(i, -1)} className={`p-1 ${i === 0 ? 'opacity-30' : ''}`}><ArrowUp size={15} color="#7A8085" /></Pressable>
              <Pressable onPress={() => mover(i, 1)} className={`p-1 ${i === contatosSeguranca.length - 1 ? 'opacity-30' : ''}`}><ArrowDown size={15} color="#7A8085" /></Pressable>
            </View>
            <Pressable
              onPress={() => contatosSeguranca.length > 1 ? setContatosSeguranca(contatosSeguranca.filter((x) => x.id !== c.id)) : toast('Mantenha ao menos 1 contato')}
              className="p-2"
            ><Trash2 size={15} color="#7A8085" /></Pressable>
          </Card>
        ))}
        <Card>
          <Text className="font-medium text-text text-sm mb-2">Serviços de emergência</Text>
          {([['policia', 'Polícia (190)'], ['samu', 'SAMU (192)'], ['bombeiros', 'Bombeiros (193)']] as const).map(([k, r]) => (
            <View key={k} className="flex-row items-center justify-between py-1">
              <Text className="text-sm text-text">{r}</Text>
              <Toggle ligado={servicos[k]} onChange={(v) => setConfigCascata({ servicosEmergencia: { ...servicos, [k]: v } })} rotulo={r} />
            </View>
          ))}
        </Card>
        <Button variante="secondary" className="w-full" onPress={() => toast('Mensagem de teste enviada (simulado)')}>Enviar mensagem de teste</Button>
      </ScrollView>
      <BottomSheet aberto={formAberto} aoFechar={() => setFormAberto(false)} titulo="Novo contato">
        <View className="gap-4">
          <Input rotulo="Nome" value={form.nome} onChangeText={(t) => setForm({ ...form, nome: t })} />
          <Input rotulo="Telefone" value={form.telefone} onChangeText={(t) => setForm({ ...form, telefone: t })} inputMode="tel" />
          <Select rotulo="Relação" value={form.relacao} onChange={(v) => setForm({ ...form, relacao: v })}
            opcoes={[['mae', 'Mãe'], ['pai', 'Pai'], ['parceiro', 'Parceiro(a)'], ['amigo', 'Amigo(a)'], ['outro', 'Outro']].map(([v, r]) => ({ valor: v, rotulo: r }))} />
          <Select rotulo="Canal" value={form.canal} onChange={(v) => setForm({ ...form, canal: v as Contato['canal'] })}
            opcoes={[{ valor: 'whatsapp', rotulo: 'WhatsApp' }, { valor: 'sms', rotulo: 'SMS' }, { valor: 'ligacao', rotulo: 'Ligação' }]} />
          <Button className="w-full" disabled={!form.nome.trim() || !form.telefone.trim()} onPress={() => {
            setContatosSeguranca([...contatosSeguranca, { id: `c${Date.now()}`, ...form }])
            setForm({ nome: '', telefone: '', relacao: 'mae', canal: 'whatsapp' })
            setFormAberto(false)
          }}>Adicionar</Button>
        </View>
      </BottomSheet>
    </View>
  )
}
