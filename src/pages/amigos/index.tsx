import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check, Copy, EllipsisVertical, MessageCircle, Navigation, Phone, Plus,
  QrCode, Users, X,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Avatar } from '../../components/Avatar'
import { BottomSheet } from '../../components/BottomSheet'
import { Input, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { iconeAmigo } from '../../components/mapa/pins'
import { distanciaMetros, fmtDistancia, haQuanto, posicaoSimulada } from '../../utils'
import { usuarioBase, type Amigo } from '../../services'
import { useStore } from '../../store/useStore'

const coresAmigos = ['#3A8E8C', '#E2A03F', '#C8553D', '#7A6FB8', '#4F8FC0', '#6FAF6F', '#B85C8A', '#8A8A8A']
const selos: Record<Amigo['status'], string> = {
  em_movimento: '🚶', em_casa: '🏠', no_trabalho: '💼', offline: '',
}

export default function Amigos() {
  const navigate = useNavigate()
  const toast = useToast()
  const {
    amigos, pedidosAmizade, compartilhamentoLocalizacao, setCompartilhamentoLocalizacao,
    sessoesEstamosJuntos, aceitarPedidoAmizade, recusarPedidoAmizade,
    removerAmigo, adicionarAmigo, usuario,
  } = useStore()

  const [aba, setAba] = useState<'amigos' | 'grupos'>('amigos')
  const [amigoSel, setAmigoSel] = useState<(Amigo & { distM?: number }) | null>(null)
  const [menuAmigo, setMenuAmigo] = useState<string | null>(null)
  const [addAberto, setAddAberto] = useState(false)
  const [telefone, setTelefone] = useState('')
  const [expandido, setExpandido] = useState(false)
  const [shareAberto, setShareAberto] = useState(false)
  const [posicoes, setPosicoes] = useState<Record<string, { lat: number; lng: number }>>({})
  const dragRef = useRef<{ y: number } | null>(null)

  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

  // Movimento simulado dos pontos
  useEffect(() => {
    const int = setInterval(() => {
      setPosicoes((p) => {
        const novo = { ...p }
        amigos.forEach((a) => {
          if (a.compartilhando === 'pausado') return
          const atual = novo[a.id] ?? { lat: a.lat, lng: a.lng }
          const passo = a.status === 'em_movimento' ? 0.0006 : 0.00015
          novo[a.id] = {
            lat: atual.lat + (Math.random() - 0.5) * passo,
            lng: atual.lng + (Math.random() - 0.5) * passo,
          }
        })
        return novo
      })
    }, 3000)
    return () => clearInterval(int)
  }, [amigos])

  const amigosComDist = useMemo(() =>
    amigos.map((a, i) => {
      const pos = posicoes[a.id] ?? { lat: a.lat, lng: a.lng }
      return { ...a, pos, distM: distanciaMetros(posicao, pos), cor: coresAmigos[i % coresAmigos.length] }
    }).sort((a, b) => a.distM - b.distM),
  [amigos, posicoes, posicao])

  const compartilhando = amigosComDist.filter((a) => a.compartilhando !== 'pausado')
  const alertasPertoAmigo = amigosComDist.filter((a) => a.compartilhando !== 'pausado' && a.bairro === 'Pina' || a.bairro === 'Santo Amaro')

  const iniciais = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="flex flex-col h-full relative">
      <Header titulo="Amigos" />
      {/* Chip de compartilhamento */}
      <div className="px-4 -mt-1 mb-2">
        <button onClick={() => setShareAberto(true)} className="bg-surface border border-surface-muted rounded-full px-3 py-1.5 text-xs text-text flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-primary" />
          {compartilhamentoLocalizacao === 'pausado' ? 'Compartilhamento pausado' : `Compartilhando com ${compartilhando.length} amigos`}
        </button>
      </div>

      {/* Mapa */}
      <div className="relative mx-4 rounded-2xl overflow-hidden shadow-card" style={{ height: expandido ? 160 : 300 }}>
        <MapContainer center={[posicao.lat, posicao.lng]} zoom={15} zoomControl={false} style={{ height: '100%', width: '100%' }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {amigosComDist.filter((a) => a.compartilhando !== 'pausado').map((a) => (
            <Marker
              key={a.id}
              position={[a.pos.lat, a.pos.lng]}
              icon={iconeAmigo(iniciais(a.nome), a.cor, selos[a.status] || (a.bateria < 15 ? '🔋' : ''))}
              eventHandlers={{ click: () => setAmigoSel(a) }}
            />
          ))}
        </MapContainer>
      </div>

      {/* Painel arrastável */}
      <div
        className="flex-1 bg-surface rounded-t-3xl -mt-4 shadow-lg flex flex-col overflow-hidden"
        style={{ minHeight: 0 }}
      >
        <div
          className="pt-2.5 pb-1 flex justify-center cursor-grab"
          onMouseDown={(e) => { dragRef.current = { y: e.clientY } }}
          onMouseUp={() => { dragRef.current = null }}
          onMouseMove={(e) => {
            if (dragRef.current && Math.abs(e.clientY - dragRef.current.y) > 40) {
              setExpandido(e.clientY < dragRef.current.y)
              dragRef.current = null
            }
          }}
          onClick={() => setExpandido(!expandido)}
        >
          <div className="w-10 h-1 rounded-full bg-surface-muted" />
        </div>

        <div className="px-4 pt-1 pb-2 flex gap-1 bg-surface">
          {(['amigos', 'grupos'] as const).map((a) => (
            <button key={a} onClick={() => setAba(a)} className={`flex-1 py-2 rounded-xl text-sm font-medium ${aba === a ? 'bg-primary-soft text-primary' : 'text-text-muted'}`}>
              {a === 'amigos' ? 'Amigos' : 'Grupos'}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
          {aba === 'amigos' ? (
            <>
              {/* Card Estamos juntos */}
              <Card variante="highlight" className="!p-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-primary/15 flex items-center justify-center"><Users size={20} className="text-primary" /></div>
                  <div className="flex-1">
                    <p className="font-title font-bold text-text">Estamos juntos</p>
                    <p className="text-xs text-text-muted">Crie um raio em volta do grupo. Se alguém se afastar, todos são avisados.</p>
                  </div>
                </div>
                <Button className="w-full mt-3" onClick={() => navigate('/amigos/estamos-juntos/novo')}>Criar sessão</Button>
              </Card>

              {alertasPertoAmigo.length > 0 && (
                <p className="text-xs text-warning flex items-center gap-1.5 px-1">
                  ⚠️ {alertasPertoAmigo[0].nome.split(' ')[0]} está perto de uma área com alerta recente
                </p>
              )}

              {pedidosAmizade.length > 0 && (
                <Card className="!p-3">
                  <p className="text-xs font-medium text-text-muted mb-2">Pedidos de amizade</p>
                  {pedidosAmizade.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 py-1.5">
                      <Avatar nome={p.nome} tamanho={34} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text truncate">{p.nome}</p>
                        <p className="text-[11px] text-text-muted">{p.bairro} · {haQuanto(p.dataHora)}</p>
                      </div>
                      <button onClick={() => { aceitarPedidoAmizade(p.id); toast(`${p.nome} agora é seu amigo`) }} className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center"><Check size={15} /></button>
                      <button onClick={() => recusarPedidoAmizade(p.id)} className="w-8 h-8 rounded-full bg-surface-muted text-text-muted flex items-center justify-center"><X size={15} /></button>
                    </div>
                  ))}
                </Card>
              )}

              {/* Lista */}
              <div className="space-y-1">
                {amigosComDist.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 py-2">
                    <button onClick={() => setAmigoSel(a)} className="relative shrink-0">
                      <div className="rounded-full" style={{ border: `2.5px solid ${a.compartilhando === 'pausado' ? '#9AA0A4' : a.cor}` }}>
                        <Avatar nome={a.nome} tamanho={38} />
                      </div>
                      {selos[a.status] && <span className="absolute -bottom-1 -right-1 text-xs bg-surface rounded-full w-5 h-5 flex items-center justify-center shadow">{selos[a.status]}</span>}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text truncate">{a.nome}</p>
                      <p className="text-xs text-text-muted">
                        {a.compartilhando === 'pausado'
                          ? `Compartilhamento pausado · última posição ${haQuanto(a.ultimaAtualizacao)}`
                          : `${a.status === 'em_movimento' ? 'Em movimento' : a.status === 'em_casa' ? 'Em casa' : a.status === 'no_trabalho' ? 'No trabalho' : 'Sem sinal'} · ${fmtDistancia(a.distM)}`}
                      </p>
                    </div>
                    <div className="relative">
                      <button onClick={() => setMenuAmigo(menuAmigo === a.id ? null : a.id)} className="w-8 h-8 flex items-center justify-center rounded-full text-text-muted">
                        <EllipsisVertical size={16} />
                      </button>
                      {menuAmigo === a.id && (
                        <div className="absolute right-0 top-9 z-20 bg-surface border border-surface-muted rounded-xl shadow-lg py-1 w-48">
                          {[
                            ['Ver no mapa', () => setAmigoSel(a)],
                            ['Avisar quando chegar', () => toast(`${a.nome.split(' ')[0]} será avisado quando você chegar`)],
                            ['Parar de compartilhar', () => toast(`Você parou de compartilhar com ${a.nome.split(' ')[0]}`)],
                            ['Remover amigo', () => { removerAmigo(a.id); toast('Amigo removido') }],
                          ].map(([rotulo, acao]) => (
                            <button key={rotulo as string} onClick={() => { (acao as () => void)(); setMenuAmigo(null) }} className="w-full text-left text-xs px-3 py-2 text-text hover:bg-surface-muted">
                              {rotulo as string}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <Button variante="secondary" className="w-full" onClick={() => setAddAberto(true)}>
                <Plus size={16} /> Adicionar amigo
              </Button>
            </>
          ) : (
            <>
              {sessoesEstamosJuntos.filter((s) => s.status === 'ativa').map((s) => (
                <Card key={s.id} variante="highlight" className="!p-4" onClick={() => navigate(`/amigos/estamos-juntos/${s.id}`)}>
                  <p className="font-title font-bold text-text">{s.nome}</p>
                  <p className="text-xs text-text-muted mt-0.5">{s.membros.length + 1} pessoas · raio de {s.raioMetros} m · ativa</p>
                </Card>
              ))}
              {sessoesEstamosJuntos.filter((s) => s.status === 'ativa').length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-text-muted">Nenhuma sessão ativa.</p>
                  <p className="text-xs text-text-muted mt-1">Crie um "Estamos juntos" quando sair com amigos.</p>
                </div>
              )}
              <Button className="w-full" onClick={() => navigate('/amigos/estamos-juntos/novo')}>
                <Plus size={16} /> Nova sessão
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Card do amigo no mapa */}
      <BottomSheet aberto={!!amigoSel} aoFechar={() => setAmigoSel(null)}>
        {amigoSel && (
          <div>
            <div className="flex items-center gap-3">
              <Avatar nome={amigoSel.nome} tamanho={48} />
              <div>
                <p className="font-title font-bold text-text">{amigoSel.nome}</p>
                <p className="text-xs text-text-muted">Perto de {amigoSel.bairro} · atualizado agora · bateria {amigoSel.bateria}%</p>
                <p className="text-xs text-text-muted">{fmtDistancia(amigoSel.distM ?? 0)} de você</p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 mt-4">
              {[
                [<Phone size={17} key="p" />, 'Ligar', () => toast(`Ligando para ${amigoSel.nome.split(' ')[0]} (simulado)`)],
                [<MessageCircle size={17} key="m" />, 'Mensagem', () => toast('Abrindo WhatsApp (simulado)')],
                [<Navigation size={17} key="n" />, 'Como chegar', () => navigate('/rede/rota-segura')],
                [<Check size={17} key="c" />, 'Avisar chegada', () => toast(`${amigoSel.nome.split(' ')[0]} será avisado quando você chegar`)],
              ].map(([icon, rotulo, acao], i) => (
                <button key={i} onClick={acao as () => void} className="flex flex-col items-center gap-1 py-2 rounded-xl bg-surface-muted/60">
                  {icon as JSX.Element}
                  <span className="text-[10px] text-text">{rotulo as string}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Adicionar amigo */}
      <BottomSheet aberto={addAberto} aoFechar={() => setAddAberto(false)} titulo="Adicionar amigo">
        <p className="text-xs font-medium text-text-muted mb-2">Pelo telefone</p>
        <div className="flex gap-2">
          <Input placeholder="(81) 9 9999-9999" value={telefone} onChange={(e) => setTelefone(e.target.value)} className="flex-1" />
          <Button onClick={() => toast('Convite enviado. Vocês vão se ver no mapa quando ele aceitar.')}>Enviar</Button>
        </div>
        <p className="text-xs font-medium text-text-muted mt-5 mb-2">Pelo seu código</p>
        <div className="flex items-center gap-2 bg-surface-muted/60 rounded-xl px-3 py-2.5">
          <span className="font-mono font-bold text-text flex-1">GUARD-4F7K</span>
          <button onClick={() => { navigator.clipboard?.writeText('GUARD-4F7K'); toast('Código copiado') }} className="text-primary"><Copy size={16} /></button>
        </div>
        <p className="text-xs font-medium text-text-muted mt-5 mb-2">Por QR code</p>
        <div className="flex items-center gap-4">
          <div className="bg-white p-2 rounded-xl"><QRCodeSVG value="GUARD-4F7K" size={72} /></div>
          <Button variante="secondary" onClick={() => toast('Abrindo câmera para ler o QR (simulado)')}><QrCode size={15} /> Ler QR</Button>
        </div>
        <Button variante="secondary" className="w-full mt-5" onClick={() => {
          adicionarAmigo({ id: `am${Date.now()}`, nome: 'Lucas Ferreira', foto: null, lat: posicao.lat + 0.001, lng: posicao.lng - 0.001, ultimaAtualizacao: new Date().toISOString(), bateria: 90, compartilhando: 'sempre', status: 'em_movimento', bairro: 'Pina' })
          toast('Lucas aceitou seu convite! Vocês já se veem no mapa.')
          setAddAberto(false)
        }}>Simular: amigo aceitou</Button>
      </BottomSheet>

      {/* Compartilhamento */}
      <BottomSheet aberto={shareAberto} aoFechar={() => setShareAberto(false)} titulo="Meu compartilhamento">
        {[
          ['sempre', 'Sempre', 'Amigos veem sua posição o tempo todo'],
          ['temporario', 'Temporário', 'Por 1h, 3h ou até chegar em casa'],
          ['trajetos', 'Só durante trajetos', 'Enquanto você estiver em uma rota segura'],
          ['pausado', 'Pausado', 'Modo invisível — amigos veem só a última posição'],
        ].map(([v, r, d]) => (
          <button key={v} onClick={() => { setCompartilhamentoLocalizacao(v === 'trajetos' ? 'temporario' : v as 'sempre'); setShareAberto(false) }} className="w-full text-left flex items-center gap-3 py-3 border-b border-surface-muted last:border-0">
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${compartilhamentoLocalizacao === v ? 'border-primary' : 'border-text-muted'}`}>
              {compartilhamentoLocalizacao === v && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
            </div>
            <div>
              <p className="text-sm font-medium text-text">{r}</p>
              <p className="text-xs text-text-muted">{d}</p>
            </div>
          </button>
        ))}
        <p className="text-[11px] text-text-muted mt-3">O amigo vê quando você pausou, mas nunca onde você está. Histórico de localização de amigos não é guardado.</p>
      </BottomSheet>
    </div>
  )
}
