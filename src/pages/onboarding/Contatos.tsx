import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowUp, Contact, Plus, Share2, Trash2, UserPlus, X } from 'lucide-react'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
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
  const navigate = useNavigate()
  const toast = useToast()
  const { contatosSeguranca, setContatosSeguranca, configCascata, setConfigCascata } = useStore()
  const [formAberto, setFormAberto] = useState(false)
  const [importarAberto, setImportarAberto] = useState(false)
  const [form, setForm] = useState({ nome: '', telefone: '', relacao: 'mae', canal: 'whatsapp' as Contato['canal'] })
  const [codigoConvite] = useState('GUARD-4F7K')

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
    <div className="flex-1 flex flex-col px-6 pt-2 pb-8">
      <h1 className="font-title font-bold text-2xl text-text">Quem você quer que a gente avise?</h1>
      <p className="text-text-muted text-sm mt-1">
        Essas pessoas serão acionadas apenas se você não responder ao agente.
      </p>

      <div className="flex gap-2 mt-5">
        <Button variante="secondary" tamanho="sm" className="flex-1" onClick={() => setImportarAberto(true)}>
          <Contact size={16} /> Importar do celular
        </Button>
        <Button variante="secondary" tamanho="sm" className="flex-1" onClick={() => setFormAberto(true)}>
          <Plus size={16} /> Adicionar manualmente
        </Button>
      </div>

      <div className="mt-4 space-y-2">
        {contatosSeguranca.map((c, i) => (
          <Card key={c.id} className="!p-3 flex items-center gap-3">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0">
              {i + 1}
            </span>
            <Avatar nome={c.nome} tamanho={36} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text truncate">{c.nome}</p>
              <p className="text-xs text-text-muted">
                {relacoes.find(([v]) => v === c.relacao)?.[1]} · {c.canal === 'whatsapp' ? 'WhatsApp' : c.canal === 'sms' ? 'SMS' : 'Ligação'}
              </p>
            </div>
            <div className="flex flex-col">
              <button onClick={() => mover(i, -1)} disabled={i === 0} className="p-1 text-text-muted disabled:opacity-30" aria-label="Subir">
                <ArrowUp size={16} />
              </button>
              <button onClick={() => mover(i, 1)} disabled={i === contatosSeguranca.length - 1} className="p-1 text-text-muted disabled:opacity-30" aria-label="Descer">
                <ArrowDown size={16} />
              </button>
            </div>
            <button
              onClick={() => setContatosSeguranca(contatosSeguranca.filter((x) => x.id !== c.id))}
              className="p-2 text-text-muted hover:text-danger"
              aria-label="Remover"
            >
              <Trash2 size={16} />
            </button>
          </Card>
        ))}
        {contatosSeguranca.length === 0 && (
          <p className="text-sm text-text-muted text-center py-4">
            Adicione pelo menos 1 contato de segurança. O contato 1 é acionado primeiro.
          </p>
        )}
      </div>

      <Card className="mt-5">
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
              <Toggle
                ligado={servicos[k]}
                onChange={(v) => setConfigCascata({ servicosEmergencia: { ...servicos, [k]: v } })}
                rotulo={rotulo}
              />
            </div>
          ))}
        </div>
      </Card>

      <Card variante="highlight" className="mt-4">
        <div className="flex items-start gap-3">
          <UserPlus size={20} className="text-primary mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-medium text-text text-sm">Convide seus amigos</p>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              Com amigos no Guardião, vocês podem ver a localização uns dos outros e usar o
              "Estamos juntos" quando saírem em grupo.
            </p>
            <div className="flex gap-2 mt-3">
              <Button tamanho="sm" variante="secondary" onClick={() => toast(`Convite copiado: ${codigoConvite}`)}>
                <Share2 size={14} /> {codigoConvite}
              </Button>
            </div>
            <p className="text-[11px] text-text-muted mt-2">
              Contatos de segurança são acionados em emergência; amigos compartilham localização no dia a dia.
            </p>
          </div>
        </div>
      </Card>

      <div className="mt-auto pt-6">
        <Button tamanho="lg" className="w-full" disabled={contatosSeguranca.length === 0} onClick={() => navigate('/onboarding/cascata')}>
          Continuar
        </Button>
      </div>

      <BottomSheet aberto={importarAberto} aoFechar={() => setImportarAberto(false)} titulo="Contatos do celular (simulado)">
        <div className="space-y-1">
          {contatosFicticios
            .filter((c) => !contatosSeguranca.some((x) => x.telefone === c.telefone))
            .map((c) => (
              <div key={c.telefone} className="flex items-center gap-3 py-2">
                <Avatar nome={c.nome} tamanho={36} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text">{c.nome}</p>
                  <p className="text-xs text-text-muted">{c.telefone}</p>
                </div>
                <Button tamanho="sm" variante="secondary" onClick={() => { adicionar(c); toast(`${c.nome} adicionado`) }}>
                  Adicionar
                </Button>
              </div>
            ))}
        </div>
        <Button variante="ghost" className="w-full mt-4" onClick={() => setImportarAberto(false)}>Fechar</Button>
      </BottomSheet>

      <BottomSheet aberto={formAberto} aoFechar={() => setFormAberto(false)} titulo="Novo contato">
        <div className="space-y-4">
          <Input rotulo="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome do contato" />
          <Input rotulo="Telefone" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} placeholder="(81) 99999-0000" inputMode="tel" />
          <Select rotulo="Relação" value={form.relacao} onChange={(e) => setForm({ ...form, relacao: e.target.value })}>
            {relacoes.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
          </Select>
          <Select rotulo="Canal preferido" value={form.canal} onChange={(e) => setForm({ ...form, canal: e.target.value as Contato['canal'] })}>
            <option value="whatsapp">WhatsApp</option>
            <option value="sms">SMS</option>
            <option value="ligacao">Ligação</option>
          </Select>
          <Button className="w-full" onClick={() => adicionar()} disabled={!form.nome.trim() || !form.telefone.trim()}>
            Adicionar contato
          </Button>
        </div>
      </BottomSheet>
    </div>
  )
}
