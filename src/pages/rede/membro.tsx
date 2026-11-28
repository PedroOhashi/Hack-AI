import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, HelpCircle, MessageSquare, ShieldCheck, ThumbsUp, X } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Avatar } from '../../components/Avatar'
import { BottomSheet } from '../../components/BottomSheet'
import { useToast } from '../../components/Toast'
import { haQuanto, iconesTipo, rotulosTipo } from '../../utils'
import {
  bairros, getOcorrencias, getUsuariosComunidade, type Ocorrencia, type UsuarioComunidade,
} from '../../services'
import { useStore } from '../../store/useStore'

const selosDisponiveis = ['Colaborador confiável', 'Guardião do bairro', 'Iluminador', 'Primeiro alerta']

export default function Membro() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { usuario, relatosDoUsuario } = useStore()
  const souEu = id === 'me'
  const [membro, setMembro] = useState<UsuarioComunidade | null>(null)
  const [posts, setPosts] = useState<Ocorrencia[]>([])
  const [seguindo, setSeguindo] = useState(false)
  const [reputacaoAberta, setReputacaoAberta] = useState(false)

  useEffect(() => {
    if (souEu) {
      setMembro({
        id: 'me', nome: `${usuario.nome || 'Ana'} ${usuario.sobrenome}`.trim(), foto: null,
        bairro: 'Graças', reputacao: 82, relatosFeitos: relatosDoUsuario.length + 3,
        selos: ['Guardiã do bairro'],
      } as unknown as UsuarioComunidade)
      setPosts(relatosDoUsuario)
      return
    }
    getUsuariosComunidade().then((lista) => setMembro(lista.find((m) => m.id === id) ?? null))
    getOcorrencias().then((o) => setPosts(o.filter((x) => x.autorId === id)))
  }, [id, souEu, usuario.nome, usuario.sobrenome, relatosDoUsuario])

  if (!membro) return <div><Header titulo="Membro" voltar /></div>

  const selos = souEu ? ['Guardiã do bairro', 'Colaborador confiável'] : selosDisponiveis.slice(0, Math.min(4, Math.floor(membro.reputacao / 25) + 1))

  return (
    <div className="pb-6">
      <Header titulo="Membro da comunidade" voltar />
      <div className="px-4 space-y-4">
        <Card variante="highlight" className="text-center py-6">
          <div className="flex justify-center"><Avatar nome={membro.nome} tamanho={72} /></div>
          <h1 className="font-title font-bold text-xl text-text mt-3">{membro.nome}</h1>
          <p className="text-sm text-text-muted">{membro.bairro}</p>
          <div className="flex gap-1.5 justify-center mt-2 flex-wrap">
            {selos.map((s) => <Badge key={s} cor="primary"><ShieldCheck size={11} /> {s}</Badge>)}
          </div>
          <div className="mt-4 px-4">
            <button className="flex items-center gap-1.5 mx-auto text-xs text-text-muted" onClick={() => setReputacaoAberta(true)}>
              Reputação: <strong className="text-text">{membro.reputacao}/100</strong> <HelpCircle size={13} />
            </button>
            <div className="h-2 rounded-full bg-surface overflow-hidden mt-1.5">
              <div className="h-full bg-primary rounded-full" style={{ width: `${membro.reputacao}%` }} />
            </div>
          </div>
          {souEu ? (
            <Button className="mt-4" variante="secondary" onClick={() => navigate('/perfil/editar')}>
              Editar perfil
            </Button>
          ) : (
            <Button
              className="mt-4"
              variante={seguindo ? 'ghost' : 'primary'}
              onClick={() => { setSeguindo(!seguindo); toast(seguindo ? 'Você deixou de seguir' : `Você agora segue ${membro.nome.split(' ')[0]}`) }}
            >
              {seguindo ? 'Seguindo ✓' : 'Seguir'}
            </Button>
          )}
        </Card>

        <div className="grid grid-cols-3 gap-2">
          {[
            { rotulo: 'Alertas enviados', valor: membro.relatosFeitos },
            { rotulo: 'Confirmações', valor: Math.floor(membro.relatosFeitos * 2.4) },
            { rotulo: '"Obrigados"', valor: Math.floor(membro.relatosFeitos * 1.1) },
          ].map((s) => (
            <Card key={s.rotulo} className="!p-3 text-center">
              <p className="font-title font-bold text-xl text-text">{s.valor}</p>
              <p className="text-[10px] text-text-muted leading-tight mt-0.5">{s.rotulo}</p>
            </Card>
          ))}
        </div>

        <div>
          <p className="font-medium text-text text-sm mb-2">Publicações recentes</p>
          {posts.length === 0 && <p className="text-xs text-text-muted">Nenhuma publicação recente.</p>}
          <div className="space-y-2">
            {posts.slice(0, 6).map((o) => (
              <Card key={o.id} className="!p-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{iconesTipo[o.tipo]}</span>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-text">{rotulosTipo[o.tipo]}</p>
                    <p className="text-[11px] text-text-muted">{bairros.find((b) => b.id === o.bairroId)?.nome} · {haQuanto(o.dataHora)}</p>
                  </div>
                  <span className="text-[11px] text-text-muted flex items-center gap-1"><CheckCircle2 size={11} />{o.confirmacoes} <ThumbsUp size={11} />{o.uteis} <MessageSquare size={11} />{o.comentarios.length}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <BottomSheet aberto={reputacaoAberta} aoFechar={() => setReputacaoAberta(false)} titulo="Como funciona a reputação?">
        <ul className="text-sm text-text space-y-2.5">
          <li className="flex gap-2"><span className="text-primary font-bold shrink-0">+5</span> por alerta enviado</li>
          <li className="flex gap-2"><span className="text-primary font-bold shrink-0">+2</span> por confirmação recebida</li>
          <li className="flex gap-2"><span className="text-primary font-bold shrink-0">+1</span> por "obrigado" ou "útil"</li>
          <li className="flex gap-2"><span className="text-warning font-bold shrink-0">−3</span> se a maioria disser "não está mais lá" logo depois do envio</li>
          <li className="flex gap-2"><span className="text-danger font-bold shrink-0">−10</span> se o alerta for removido pela moderação</li>
        </ul>
        <p className="text-xs text-text-muted mt-4 leading-relaxed">
          Alertas de quem tem mais reputação têm mais peso no nível de risco e aparecem com mais
          destaque no mapa e no feed.
        </p>
        <Button variante="ghost" className="w-full mt-4" onClick={() => setReputacaoAberta(false)}>
          <X size={15} /> Fechar
        </Button>
      </BottomSheet>
    </div>
  )
}
