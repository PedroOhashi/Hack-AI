import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, Circle, Marker, TileLayer } from 'react-leaflet'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input, Select, Slider, Toggle } from '../../components/Form'
import { Avatar } from '../../components/Avatar'
import { useToast } from '../../components/Toast'
import { iconeAmigo } from '../../components/mapa/pins'
import { distanciaMetros, posicaoSimulada } from '../../utils'
import { usuarioBase } from '../../services'
import { useStore } from '../../store/useStore'

const sugestoesRaio = [
  { rotulo: 'Bar', m: 50 }, { rotulo: 'Festa', m: 100 }, { rotulo: 'Show', m: 300 }, { rotulo: 'Praia', m: 500 },
]

export default function EstamosJuntosNovo() {
  const navigate = useNavigate()
  const toast = useToast()
  const { amigos, criarSessaoEstamosJuntos } = useStore()
  const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

  const [nome, setNome] = useState('')
  const [selecionados, setSelecionados] = useState<string[]>([])
  const [raio, setRaio] = useState(300)
  const [centroMovel, setCentroMovel] = useState(false)
  const [termino, setTermino] = useState('03:00')
  const [perguntarQuemSai, setPerguntarQuemSai] = useState(true)
  const [cascataSeNaoResponder, setCascataSeNaoResponder] = useState(true)
  const [minutosSemResposta, setMinutosSemResposta] = useState(5)
  const [enviando, setEnviando] = useState(false)

  const perto = useMemo(() =>
    amigos.filter((a) => a.compartilhando !== 'pausado')
      .map((a) => ({ ...a, distM: distanciaMetros(posicao, a) }))
      .filter((a) => a.distM < 150),
  [amigos, posicao])

  const criar = () => {
    if (selecionados.length === 0) { toast('Selecione pelo menos um amigo'); return }
    setEnviando(true)
    setTimeout(() => {
      const id = `ej${Date.now()}`
      criarSessaoEstamosJuntos({
        id, nome: nome || 'Rolê com amigos',
        membros: selecionados, centro: posicao, raioMetros: raio, status: 'ativa',
      })
      setTimeout(() => navigate(`/amigos/estamos-juntos/${id}`), 800)
    }, 2000)
  }

  const toggleSelecionado = (id: string) =>
    setSelecionados((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id])

  return (
    <div>
      <Header titulo="Estamos juntos" voltar />
      <div className="px-4 pb-8 space-y-4">
        <Card>
          <Input rotulo="Nome do rolê" placeholder="🎉 Show no Marco Zero" value={nome} onChange={(e) => setNome(e.target.value)} />
        </Card>

        <Card>
          <p className="text-sm font-medium text-text mb-2">Quem está junto?</p>
          {perto.length > 0 && (
            <div className="bg-primary-soft rounded-xl px-3 py-2 mb-3 text-xs text-primary">
              {perto.map((a) => a.nome.split(' ')[0]).join(', ')} {perto.length === 1 ? 'está' : 'estão'} aqui perto. Adicionar?
            </div>
          )}
          <div className="space-y-1">
            {amigos.filter((a) => a.compartilhando !== 'pausado').map((a) => (
              <button key={a.id} onClick={() => toggleSelecionado(a.id)} className="w-full flex items-center gap-3 py-1.5">
                <Avatar nome={a.nome} tamanho={34} />
                <span className="text-sm text-text flex-1 text-left">{a.nome}</span>
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${selecionados.includes(a.id) ? 'bg-primary border-primary' : 'border-surface-muted'}`}>
                  {selecionados.includes(a.id) && <span className="text-white text-xs">✓</span>}
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <p className="text-sm font-medium text-text mb-1">Tamanho do raio: <strong>{raio} m</strong></p>
          <div className="flex gap-1.5 mb-3">
            {sugestoesRaio.map((s) => (
              <button key={s.rotulo} onClick={() => setRaio(s.m)} className={`px-3 py-1.5 rounded-full text-xs font-medium ${raio === s.m ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}>
                {s.rotulo} · {s.m} m
              </button>
            ))}
          </div>
          <Slider min={50} max={1000} passo={50} valor={raio} onChange={setRaio} />
          <div className="mt-3 rounded-xl overflow-hidden" style={{ height: 140 }}>
            <MapContainer center={[posicao.lat, posicao.lng]} zoom={15} zoomControl={false} style={{ height: '100%' }} dragging={false} scrollWheelZoom={false}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Circle center={[posicao.lat, posicao.lng]} radius={raio} pathOptions={{ color: '#3A8E8C', fillColor: '#3A8E8C', fillOpacity: 0.12 }} />
              {selecionados.map((id, i) => {
                const a = amigos.find((x) => x.id === id)!
                return <Marker key={id} position={[a.lat, a.lng]} icon={iconeAmigo(a.nome.split(' ').map((p) => p[0]).slice(0, 2).join(''), '#3A8E8C', '')} />
              })}
            </MapContainer>
          </div>
        </Card>

        <Card>
          <p className="text-sm font-medium text-text mb-2">Centro do raio</p>
          <div className="flex gap-2">
            {[['Fixo no local', false], ['Acompanha o grupo', true]].map(([r, v]) => (
              <button key={r as string} onClick={() => setCentroMovel(v as boolean)} className={`flex-1 py-2.5 rounded-xl text-sm font-medium ${centroMovel === v ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'}`}>
                {r as string}
              </button>
            ))}
          </div>
          <p className="text-xs text-text-muted mt-2">
            {centroMovel ? 'O círculo se move junto com o grupo — ideal para quem está caminhando junto.' : 'O círculo fica fixo no endereço do rolê.'}
          </p>
        </Card>

        <Card>
          <Select rotulo="Até quando" value={termino} onChange={(e) => setTermino(e.target.value)}>
            <option value="01:00">Até 01:00</option>
            <option value="03:00">Até 03:00</option>
            <option value="05:00">Até 05:00</option>
            <option value="manual">Até eu encerrar</option>
          </Select>
          <div className="mt-4 space-y-3">
            <Toggle ligado={perguntarQuemSai} onChange={setPerguntarQuemSai} rotulo="Perguntar a quem saiu se está bem" />
            <Toggle ligado={cascataSeNaoResponder} onChange={setCascataSeNaoResponder} rotulo="Se não responder, acionar a cascata" />
            {cascataSeNaoResponder && (
              <Select rotulo="Acionar depois de" value={String(minutosSemResposta)} onChange={(e) => setMinutosSemResposta(Number(e.target.value))}>
                <option value="5">5 min sem resposta</option>
                <option value="10">10 min sem resposta</option>
                <option value="15">15 min sem resposta</option>
              </Select>
            )}
          </div>
        </Card>

        <Button tamanho="lg" className="w-full" carregando={enviando} onClick={criar}>
          {enviando ? 'Enviando convites…' : 'Começar'}
        </Button>
      </div>
    </div>
  )
}
