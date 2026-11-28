import { useState } from 'react'
import { ArrowDown, ArrowUp, CheckCircle2, Contact, Pencil, Plus, Send, Trash2 } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Input, Select, Toggle } from '../../components/Form'
import { Avatar } from '../../components/Avatar'
import { useToast } from '../../components/Toast'
import { useStore, type Contato } from '../../store/useStore'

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

export default function ContatosPerfil() {
  const toast = useToast()
  const {
    contatosSeguranca, setContatosSeguranca, configCascata, setConfigCascata,
    atualizarContato, confirmarConviteContato, usuario,
  } = useStore()
  const [formAberto, setFormAberto] = useState(false)
  const [importarAberto, setImportarAberto] = useState(false)
  const [editando, setEditando] = useState<Contato | null>(null)
  const [convite, setConvite] = useState<Contato | null>(null)
  const [form, setForm] = useState({ nome: '', telefone: '', relacao: 'mae', canal: 'whatsapp' as Contato['canal'] })

  const mover = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= contatosSeguranca.length) return
    const lista = [...contatosSeguranca]
    ;[lista[i], lista[j]] = [lista[j], lista[i]]
    setContatosSeguranca(lista)
  }

  const remover = (c: Contato) => {
    if (contatosSeguranca.length <= 1) {
      toast('Você precisa manter pelo menos 1 contato de segurança 💚')
      return
    }
    setContatosSeguranca(contatosSeguranca.filter((x) => x.id !== c.id))
    toast(`${c.nome} removido`)
  }

  const adicionar = (c?: Partial<typeof form>) => {
    const f = { ...form, ...c }
    if (!f.nome.trim() || !f.telefone.trim() || contatosSeguranca.length >= 5) return
    const novo: Contato = { id: `c${Date.now()}`, nome: f.nome, telefone: f.telefone, relacao: f.relacao, canal: f.canal, status: 'pendente' }
    setContatosSeguranca([...contatosSeguranca, novo])
    setForm({ nome: '', telefone: '', relacao: 'mae', canal: 'whatsapp' })
    setFormAberto(false)
    setConvite(novo)
  }

  const servicos = configCascata.servicosEmergencia

  return (
    <div>
      <Header titulo="Contatos de segurança" voltar />
      <div className="px-4 pb-8 space-y-4">
        <p className="text-sm text-text-muted">
          Acionados apenas se você não responder ao agente. O contato 1 é avisado primeiro — arraste para reordenar.
        </p>

        <div className="flex gap-2">
          <Button variante="secondary" tamanho="sm" className="flex-1" onClick={() => setImportarAberto(true)}>
            <Contact size={15} /> Importar
          </Button>
          <Button variante="secondary" tamanho="sm" className="flex-1" onClick={() => setFormAberto(true)}>
            <Plus size={15} /> Adicionar
          </Button>
        </div>

        <div className="space-y-2">
          {contatosSeguranca.map((c, i) => (
            <Card key={c.id} className="!p-3">
              <div className="flex items-center gap-3">
                <div className="flex flex-col">
                  <button onClick={() => mover(i, -1)} disabled={i === 0} className="p-0.5 text-text-muted disabled:opacity-30" aria-label="Subir"><ArrowUp size={14} /></button>
                  <button onClick={() => mover(i, 1)} disabled={i === contatosSeguranca.length - 1} className="p-0.5 text-text-muted disabled:opacity-30" aria-label="Descer"><ArrowDown size={14} /></button>
                </div>
                <Avatar nome={c.nome} tamanho={38} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text truncate">{c.nome}</p>
                  <p className="text-xs text-text-muted">
                    {relacoes.find(([v]) => v === c.relacao)?.[1]} · {c.telefone} · {c.canal === 'whatsapp' ? 'WhatsApp' : c.canal === 'sms' ? 'SMS' : 'Ligação'}
                  </p>
                  <div className="mt-1">
                    {c.status === 'pendente'
                      ? <Badge cor="warning">Convite pendente</Badge>
                      : <Badge cor="primary"><CheckCircle2 size={10} /> Confirmado</Badge>}
                  </div>
                </div>
              </div>
              <div className="flex gap-1 mt-2 border-t border-surface-muted/60 pt-2">
                <button onClick={() => toast(`Mensagem de teste enviada para ${c.nome}`)} className="flex-1 text-xs text-text-muted py-1.5 flex items-center justify-center gap-1">
                  <Send size={12} /> Teste
                </button>
                {c.status === 'pendente' && (
                  <button onClick={() => toast(`Convite reenviado para ${c.nome}`)} className="flex-1 text-xs text-text-muted py-1.5">Reenviar convite</button>
                )}
                <button onClick={() => setEditando(c)} className="flex-1 text-xs text-text-muted py-1.5 flex items-center justify-center gap-1">
                  <Pencil size={12} /> Editar
                </button>
                <button onClick={() => remover(c)} className="flex-1 text-xs text-danger py-1.5 flex items-center justify-center gap-1">
                  <Trash2 size={12} /> Remover
                </button>
              </div>
            </Card>
          ))}
          {contatosSeguranca.length === 0 && (
            <Card><p className="text-sm text-text-muted text-center py-4">Adicione pelo menos 1 contato de segurança.</p></Card>
          )}
        </div>

        <Card>
          <p className="font-medium text-text text-sm">Serviços de emergência</p>
          <p className="text-xs text-text-muted mt-0.5 mb-3">
            Acionados apenas na última etapa, se nenhum contato confirmar que você está bem.
          </p>
          <div className="space-y-3">
            {([
              ['policia', 'Polícia (190)'],
              ['samu', 'SAMU (192)'],
              ['bombeiros', 'Bombeiros (193)'],
            ] as const).map(([k, rotulo]) => (
              <div key={k} className="flex items-center justify-between">
                <span className="text-sm text-text">{rotulo}</span>
                <Toggle ligado={servicos[k]} onChange={(v) => setConfigCascata({ servicosEmergencia: { ...servicos, [k]: v } })} rotulo={rotulo} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Importar */}
      <BottomSheet aberto={importarAberto} aoFechar={() => setImportarAberto(false)} titulo="Contatos do celular (simulado)">
        {contatosFicticios
          .filter((c) => !contatosSeguranca.some((x) => x.telefone === c.telefone))
          .map((c) => (
            <div key={c.telefone} className="flex items-center gap-3 py-2">
              <Avatar nome={c.nome} tamanho={36} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text">{c.nome}</p>
                <p className="text-xs text-text-muted">{c.telefone}</p>
              </div>
              <Button tamanho="sm" variante="secondary" onClick={() => adicionar(c)}>Adicionar</Button>
            </div>
          ))}
      </BottomSheet>

      {/* Novo contato */}
      <BottomSheet aberto={formAberto} aoFechar={() => setFormAberto(false)} titulo="Novo contato">
        <div className="space-y-4">
          <Input rotulo="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
          <Input rotulo="Telefone" inputMode="tel" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} placeholder="(81) 99999-0000" />
          <Select rotulo="Relação" value={form.relacao} onChange={(e) => setForm({ ...form, relacao: e.target.value })}>
            {relacoes.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
          </Select>
          <Select rotulo="Canal preferido" value={form.canal} onChange={(e) => setForm({ ...form, canal: e.target.value as Contato['canal'] })}>
            <option value="whatsapp">WhatsApp</option>
            <option value="sms">SMS</option>
            <option value="ligacao">Ligação</option>
          </Select>
          <Button className="w-full" onClick={() => adicionar()} disabled={!form.nome.trim() || !form.telefone.trim()}>
            Adicionar e enviar convite
          </Button>
        </div>
      </BottomSheet>

      {/* Editar contato */}
      <BottomSheet aberto={!!editando} aoFechar={() => setEditando(null)} titulo="Editar contato">
        {editando && (
          <div className="space-y-4">
            <Input rotulo="Nome" value={editando.nome} onChange={(e) => setEditando({ ...editando, nome: e.target.value })} />
            <Input rotulo="Telefone" value={editando.telefone} onChange={(e) => setEditando({ ...editando, telefone: e.target.value })} />
            <Select rotulo="Relação" value={editando.relacao} onChange={(e) => setEditando({ ...editando, relacao: e.target.value })}>
              {relacoes.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </Select>
            <Select rotulo="Canal preferido" value={editando.canal} onChange={(e) => setEditando({ ...editando, canal: e.target.value as Contato['canal'] })}>
              <option value="whatsapp">WhatsApp</option>
              <option value="sms">SMS</option>
              <option value="ligacao">Ligação</option>
            </Select>
            <Button className="w-full" onClick={() => { atualizarContato(editando.id, editando); setEditando(null); toast('Contato atualizado') }}>
              Salvar
            </Button>
          </div>
        )}
      </BottomSheet>

      {/* Prévia do convite */}
      <BottomSheet aberto={!!convite} aoFechar={() => setConvite(null)} titulo="Convite enviado">
        {convite && (
          <div>
            <div className="bg-[#E3F1F0] rounded-xl rounded-tl-none p-3 text-xs text-text max-w-[90%]">
              🛡️ A {usuario.nome || 'Ana'} adicionou você como contato de segurança no Guardião.
              Você só será avisado se ela precisar de ajuda.
            </div>
            <p className="text-xs text-text-muted mt-3">
              Enviado por WhatsApp para {convite.nome}. O contato só aparece como "Confirmado" depois que aceitar.
            </p>
            <Button className="w-full mt-4" onClick={() => { confirmarConviteContato(convite.id); setConvite(null); toast(`${convite.nome} aceitou ser seu contato`) }}>
              Simular: contato aceitou
            </Button>
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
