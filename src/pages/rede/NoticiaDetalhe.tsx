import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Bookmark, MapPin, Share2 } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Badge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { RiskIndicator } from '../../components/RiskIndicator'
import { MiniMapa } from '../../components/MiniMapa'
import { Avatar } from '../../components/Avatar'
import { useToast } from '../../components/Toast'
import { haQuanto, iconesTipo, rotulosTipo } from '../../utils'
import {
  bairros, getNoticias, getOcorrencias, getUsuariosComunidade,
  type Noticia, type Ocorrencia, type UsuarioComunidade,
} from '../../services'
import { useStore } from '../../store/useStore'

export default function NoticiaDetalhe() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { noticiasSalvas, toggleNoticiaSalva } = useStore()
  const [noticia, setNoticia] = useState<Noticia | null>(null)
  const [relatos, setRelatos] = useState<Ocorrencia[]>([])
  const [membros, setMembros] = useState<UsuarioComunidade[]>([])

  useEffect(() => {
    getNoticias().then((lista) => setNoticia(lista.find((n) => n.id === id) ?? null))
    getOcorrencias().then(setRelatos)
    getUsuariosComunidade().then(setMembros)
  }, [id])

  if (!noticia) return <div className="p-4"><Header titulo="Notícia" voltar /></div>

  const bairro = bairros.find((b) => b.id === noticia.bairroId)
  const proximos = relatos.filter((o) => o.bairroId === noticia.bairroId).slice(0, 3)

  return (
    <div className="pb-6">
      <Header titulo="Notícia" voltar />
      <div className="px-4 space-y-4">
        <div className="bg-warning-soft text-warning text-xs font-medium rounded-xl px-3 py-2 text-center">
          Conteúdo de exemplo para demonstração
        </div>

        <div>
          <Badge cor={noticia.categoria === 'comunidade' ? 'primary' : 'secondary'}>
            {noticia.categoria === 'comunidade' ? 'Relato da comunidade' : 'Notícia'}
          </Badge>
          <h1 className="font-title font-bold text-xl text-text mt-2 leading-snug">{noticia.titulo}</h1>
          <p className="text-xs text-text-muted mt-2">
            {noticia.fonte} · {haQuanto(noticia.data)} · {bairro?.nome}
            {bairro && <span className="ml-2"><RiskIndicator nivel={bairro.nivelRisco} tamanho="sm" /></span>}
          </p>
        </div>

        <div className="text-sm text-text leading-relaxed space-y-3">
          <p>{noticia.resumo}</p>
          <p>
            Moradores relatam que a situação vem sendo acompanhada pela comunidade local, com
            registros frequentes no mapa colaborativo do Guardião. Este é um texto fictício de
            demonstração e não representa um fato real.
          </p>
          <p>
            A recomendação dos vizinhos é evitar o trecho nos horários de maior risco e preferir
            vias mais movimentadas. Ocorrências podem ser reportadas diretamente no mapa do app.
          </p>
          <p>
            Em caso de emergência, a orientação permanece: ligue 190 para a Polícia Militar.
          </p>
        </div>

        <Card>
          <p className="text-xs font-medium text-text-muted mb-2 flex items-center gap-1">
            <MapPin size={13} /> Local aproximado · {bairro?.nome}
          </p>
          {bairro && <MiniMapa pontos={[[bairro.lat - 0.003, bairro.lng - 0.003], [bairro.lat, bairro.lng], [bairro.lat + 0.003, bairro.lng + 0.003]]} altura={130} />}
        </Card>

        {proximos.length > 0 && (
          <div>
            <p className="text-sm font-medium text-text mb-2">Relatos da comunidade próximos</p>
            <div className="space-y-2">
              {proximos.map((o) => {
                const autor = membros.find((m) => m.id === o.autorId)
                return (
                  <Card key={o.id} className="!p-3 flex items-center gap-3">
                    <Avatar nome={o.anonimo ? 'Anônimo' : autor?.nome ?? 'Membro'} tamanho={32} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-text">{iconesTipo[o.tipo]} {rotulosTipo[o.tipo]}</p>
                      <p className="text-[11px] text-text-muted">{haQuanto(o.dataHora)} · {o.confirmacoes} confirmações</p>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button className="flex-1" onClick={() => navigate('/rede')}>
            Ver bairro no mapa
          </Button>
          <Button variante="secondary" onClick={() => toast('Link copiado')} aria-label="Compartilhar">
            <Share2 size={16} />
          </Button>
          <Button
            variante="secondary"
            onClick={() => { toggleNoticiaSalva(noticia.id); toast(noticiasSalvas.includes(noticia.id) ? 'Removida dos salvos' : 'Notícia salva') }}
            aria-label="Salvar"
          >
            <Bookmark size={16} fill={noticiasSalvas.includes(noticia.id) ? 'currentColor' : 'none'} />
          </Button>
        </div>
      </div>
    </div>
  )
}
