import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2, Lightbulb, MapPin, MessageSquare, MoreHorizontal, Plus, Share2, ThumbsUp, TrendingUp,
} from 'lucide-react'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Avatar } from '../../components/Avatar'
import { BottomSheet } from '../../components/BottomSheet'
import { Button } from '../../components/Button'
import { TextArea } from '../../components/Form'
import { EmptyState } from '../../components/EmptyState'
import { useToast } from '../../components/Toast'
import { corCategoria, haQuanto, iconesTipo, rotulosTipo } from '../../utils'
import {
  bairros, getOcorrencias, getUsuariosComunidade,
  type Ocorrencia, type UsuarioComunidade,
} from '../../services'
import { useStore } from '../../store/useStore'

// Publicações extras (dicas e atualizações positivas) para o feed não ficar só negativo
const postsExtras = [
  { id: 'pe1', tipoPost: 'dica', autor: 'u2', bairroId: 'boa-viagem', texto: 'Dica: à noite, prefiram caminhar pela Av. Domingos Ferreira — é mais movimentada e iluminada que as ruas internas.', dataHora: new Date(Date.now() - 5 * 3600e3).toISOString() },
  { id: 'pe2', tipoPost: 'positiva', autor: 'u5', bairroId: 'casa-forte', texto: 'Atualização boa: trocaram as lâmpadas dos postes da Praça de Casa Forte. O trecho está bem mais iluminado agora. 💡', dataHora: new Date(Date.now() - 26 * 3600e3).toISOString() },
  { id: 'pe3', tipoPost: 'positiva', autor: 'u9', bairroId: 'espinheiro', texto: 'Policiamento reforçado na Praça do Espinheiro nos fins de tarde. Deu pra notar a diferença essa semana.', dataHora: new Date(Date.now() - 50 * 3600e3).toISOString() },
  { id: 'pe4', tipoPost: 'dica', autor: 'u12', bairroId: 'varzea', texto: 'Quem volta da faculdade tarde: o grupo "Volta Junta" sai todo dia 22h05 do portão principal rumo ao terminal. Chegar junto é sempre melhor.', dataHora: new Date(Date.now() - 30 * 3600e3).toISOString() },
  { id: 'pe5', tipoPost: 'positiva', autor: 'u3', bairroId: 'pina', texto: 'A mutirão de limpeza da Rua do Sol deixou o trecho bem menos deserto. Parabéns a quem organizou!', dataHora: new Date(Date.now() - 70 * 3600e3).toISOString() },
]

const escopos = [
  ['perto', 'Perto de mim'],
  ['seguindo', 'Bairros que sigo'],
  ['cidade', 'Toda a cidade'],
] as const

interface Post {
  id: string
  tipoPost: 'alerta' | 'dica' | 'positiva'
  ocorrencia?: Ocorrencia
  autor?: UsuarioComunidade
  anonimo?: boolean
  bairroId: string
  texto: string
  dataHora: string
  confirmacoes: number
  uteis: number
}

export default function ComunidadeView() {
  const navigate = useNavigate()
  const toast = useToast()
  const { bairrosSeguidos, toggleBairroSeguido, relatosDoUsuario } = useStore()
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([])
  const [membros, setMembros] = useState<UsuarioComunidade[]>([])
  const [escopo, setEscopo] = useState<(typeof escopos)[number][0]>('perto')
  const [reacoes, setReacoes] = useState<Record<string, { c: boolean; u: boolean }>>({})
  const [comentariosPost, setComentariosPost] = useState<Post | null>(null)
  const [comentarios, setComentarios] = useState<Record<string, string[]>>({})
  const [comentarioTexto, setComentarioTexto] = useState('')
  const [menuPost, setMenuPost] = useState<Post | null>(null)
  const [ocultos, setOcultos] = useState<string[]>([])
  const [seguirBairrosAberto, setSeguirBairrosAberto] = useState(false)

  useEffect(() => {
    getOcorrencias().then(setOcorrencias)
    getUsuariosComunidade().then(setMembros)
  }, [])

  const posts = useMemo<Post[]>(() => {
    const autor = (id: string | null) => membros.find((m) => m.id === id)
    const alertas: Post[] = [...relatosDoUsuario, ...ocorrencias].map((o) => ({
      id: o.id, tipoPost: 'alerta', ocorrencia: o, autor: autor(o.autorId), anonimo: o.anonimo,
      bairroId: o.bairroId, texto: o.descricao, dataHora: o.dataHora,
      confirmacoes: o.confirmacoes, uteis: o.uteis,
    }))
    const extras: Post[] = postsExtras.map((p) => ({
      id: p.id, tipoPost: p.tipoPost as 'dica' | 'positiva', autor: autor(p.autor),
      bairroId: p.bairroId, texto: p.texto, dataHora: p.dataHora,
      confirmacoes: Math.floor(Math.random() * 4), uteis: 5 + Math.floor(Math.random() * 30),
    }))
    return [...alertas, ...extras].sort((a, b) => +new Date(b.dataHora) - +new Date(a.dataHora))
  }, [ocorrencias, membros, relatosDoUsuario])

  const postsFiltrados = posts.filter((p) => {
    if (ocultos.includes(p.id)) return false
    if (escopo === 'seguindo') return bairrosSeguidos.includes(p.bairroId)
    if (escopo === 'perto') return ['gracas', 'boa-vista', 'espinheiro', 'madalena'].includes(p.bairroId)
    return true
  })

  const reagir = (p: Post, tipo: 'c' | 'u') => {
    const marcado = reacoes[p.id]?.[tipo] ?? false
    setReacoes((r) => ({ ...r, [p.id]: { c: r[p.id]?.c ?? false, u: r[p.id]?.u ?? false, [tipo]: !marcado } }))
    toast(marcado ? 'Marcação removida' : tipo === 'c' ? 'Você confirmou o relato' : 'Marcado como útil')
  }

  const comentar = () => {
    if (!comentarioTexto.trim() || !comentariosPost) return
    setComentarios((c) => ({ ...c, [comentariosPost.id]: [...(c[comentariosPost.id] ?? []), comentarioTexto] }))
    setComentarioTexto('')
  }

  return (
    <div className="px-4 pb-6">
      {/* Escopo + seguir bairros */}
      <div className="flex gap-2 mb-3">
        {escopos.map(([v, r]) => (
          <button key={v} onClick={() => setEscopo(v)} className={`px-3 py-1.5 rounded-full text-xs font-medium ${escopo === v ? 'bg-primary text-white' : 'bg-surface text-text-muted'}`}>
            {r}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        <span className="text-xs text-text-muted shrink-0">Bairros que sigo:</span>
        {bairrosSeguidos.length === 0 && <span className="text-xs text-text-muted">nenhum ainda</span>}
        {bairrosSeguidos.map((id) => (
          <Badge key={id} cor="primary" className="shrink-0">{bairros.find((b) => b.id === id)?.nome}</Badge>
        ))}
        <button onClick={() => setSeguirBairrosAberto(true)} className="w-7 h-7 rounded-full bg-surface flex items-center justify-center shrink-0 text-text-muted">
          <Plus size={15} />
        </button>
      </div>

      {postsFiltrados.length === 0 ? (
        <EmptyState icone={TrendingUp} titulo="Nada por aqui" texto="Siga bairros para ver o que a comunidade está reportando neles." />
      ) : (
        <div className="space-y-3 mt-2">
          {postsFiltrados.map((p) => {
            const marquei = reacoes[p.id]
            const conf = p.confirmacoes + (marquei?.c ? 1 : 0)
            const uteis = p.uteis + (marquei?.u ? 1 : 0)
            return (
              <Card key={p.id}>
                <div className="flex items-start gap-3">
                  <Avatar nome={p.anonimo ? 'Membro anônimo' : p.autor?.nome ?? 'Membro'} tamanho={38} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <button className="text-sm font-medium text-text truncate" onClick={() => p.autor && !p.anonimo && navigate(`/rede/membro/${p.autor.id}`)}>
                        {p.anonimo ? 'Membro anônimo' : p.autor?.nome ?? 'Membro'}
                      </button>
                      {p.autor && !p.anonimo && p.autor.reputacao >= 70 && (
                        <span className="text-[10px] text-primary flex items-center gap-0.5 shrink-0"><CheckCircle2 size={11} /> {p.autor.selo}</span>
                      )}
                    </div>
                    <p className="text-xs text-text-muted">{bairros.find((b) => b.id === p.bairroId)?.nome} · {haQuanto(p.dataHora)}</p>
                  </div>
                  <button onClick={() => setMenuPost(p)} aria-label="Opções" className="p-1 text-text-muted">
                    <MoreHorizontal size={18} />
                  </button>
                </div>

                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {p.ocorrencia && (
                    <>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ backgroundColor: `${corCategoria[p.ocorrencia.categoria]}18`, color: corCategoria[p.ocorrencia.categoria] }}>
                        {iconesTipo[p.ocorrencia.tipo]} {rotulosTipo[p.ocorrencia.tipo]}
                      </span>
                    </>
                  )}
                  {p.tipoPost === 'dica' && <Badge cor="secondary"><Lightbulb size={11} /> Dica</Badge>}
                  {p.tipoPost === 'positiva' && <Badge cor="low">✨ Boa notícia</Badge>}
                  {conf >= 5 && <Badge cor="primary"><CheckCircle2 size={11} /> Confirmado pela comunidade</Badge>}
                </div>

                <p className="text-sm text-text mt-2 leading-relaxed">{p.texto}</p>
                <p className="text-[11px] text-text-muted mt-2">{conf} confirmações · {uteis} úteis</p>

                <div className="flex gap-1 mt-2 border-t border-surface-muted pt-2">
                  <button onClick={() => reagir(p, 'c')} className={`flex-1 py-1.5 text-xs flex items-center justify-center gap-1 min-h-[36px] rounded-lg ${marquei?.c ? 'text-primary font-semibold bg-primary-soft' : 'text-text-muted hover:text-primary'}`}>
                    <CheckCircle2 size={14} /> Confirmo{marquei?.c && ' ✓'}
                  </button>
                  <button onClick={() => reagir(p, 'u')} className={`flex-1 py-1.5 text-xs flex items-center justify-center gap-1 min-h-[36px] rounded-lg ${marquei?.u ? 'text-primary font-semibold bg-primary-soft' : 'text-text-muted hover:text-primary'}`}>
                    <ThumbsUp size={14} /> Útil{marquei?.u && ' ✓'}
                  </button>
                  <button onClick={() => setComentariosPost(p)} className="flex-1 py-1.5 text-xs text-text-muted hover:text-primary flex items-center justify-center gap-1 min-h-[36px]">
                    <MessageSquare size={14} /> Comentar {(comentarios[p.id]?.length ?? 0) > 0 && `(${comentarios[p.id].length})`}
                  </button>
                  {p.ocorrencia && (
                    <button onClick={() => navigate('/rede')} className="flex-1 py-1.5 text-xs text-text-muted hover:text-primary flex items-center justify-center gap-1 min-h-[36px]">
                      <MapPin size={14} /> Ver no mapa
                    </button>
                  )}
                  <button onClick={() => toast('Link copiado para compartilhar')} className="py-1.5 px-2 text-xs text-text-muted min-h-[36px]">
                    <Share2 size={14} />
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Comentários */}
      <BottomSheet aberto={!!comentariosPost} aoFechar={() => setComentariosPost(null)} titulo="Comentários">
        {(comentarios[comentariosPost?.id ?? ''] ?? []).length === 0 && (
          <p className="text-sm text-text-muted py-4 text-center">Seja a primeira pessoa a comentar.</p>
        )}
        <ul className="space-y-3">
          {(comentarios[comentariosPost?.id ?? ''] ?? []).map((c, i) => (
            <li key={i} className="flex gap-2.5">
              <Avatar nome="Ana" tamanho={30} />
              <div className="bg-surface-muted/60 rounded-xl px-3 py-2 text-sm text-text flex-1">{c}</div>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2">
          <TextArea placeholder="Escreva um comentário..." value={comentarioTexto} onChange={(e) => setComentarioTexto(e.target.value)} />
          <Button className="w-full" onClick={comentar} disabled={!comentarioTexto.trim()}>Enviar</Button>
        </div>
      </BottomSheet>

      {/* Moderação */}
      <BottomSheet aberto={!!menuPost} aoFechar={() => setMenuPost(null)} titulo="Opções da publicação">
        <div className="space-y-1">
          <button className="w-full text-left py-3 text-sm text-text" onClick={() => { toast('Denúncia enviada para análise. Obrigado.'); setMenuPost(null) }}>
            Denunciar conteúdo
          </button>
          <button className="w-full text-left py-3 text-sm text-text" onClick={() => { if (menuPost) setOcultos((o) => [...o, menuPost.id]); setMenuPost(null); toast('Publicação ocultada') }}>
            Ocultar publicação
          </button>
          <Button variante="ghost" className="w-full" onClick={() => setMenuPost(null)}>Cancelar</Button>
        </div>
      </BottomSheet>

      {/* Seguir bairros */}
      <BottomSheet aberto={seguirBairrosAberto} aoFechar={() => setSeguirBairrosAberto(false)} titulo="Seguir bairros">
        <div className="space-y-1">
          {bairros.map((b) => (
            <div key={b.id} className="flex items-center justify-between py-2">
              <span className="text-sm text-text">{b.nome}</span>
              <Button tamanho="sm" variante={bairrosSeguidos.includes(b.id) ? 'ghost' : 'secondary'} onClick={() => toggleBairroSeguido(b.id)}>
                {bairrosSeguidos.includes(b.id) ? 'Seguindo ✓' : 'Seguir'}
              </Button>
            </div>
          ))}
        </div>
      </BottomSheet>
    </div>
  )
}
