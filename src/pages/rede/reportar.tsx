import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import { AlertTriangle, Check } from 'lucide-react'
import { Header } from '../../components/Header'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Checkbox, Select, TextArea } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { corCategoria, distanciaMetros, iconesTipo, posicaoSimulada, rotulosTipo, tiposPorCategoria } from '../../utils'
import { bairros, usuarioBase } from '../../services'
import { useStore } from '../../store/useStore'

const posicao = posicaoSimulada(usuarioBase.casa, usuarioBase.trabalho)

export default function Reportar() {
  const navigate = useNavigate()
  const toast = useToast()
  const { adicionarRelato } = useStore()
  const [tipo, setTipo] = useState<string | null>(null)
  const [pino, setPino] = useState<[number, number]>([posicao.lat, posicao.lng])
  const [quando, setQuando] = useState('agora')
  const [descricao, setDescricao] = useState('')
  const [feridos, setFeridos] = useState('')
  const [anonimo, setAnonimo] = useState(false)
  const marcador = useRef<L.Marker>(null)

  const publicar = () => {
    if (!tipo) return
    const categoria = tiposPorCategoria.find((c) => c.tipos.includes(tipo))?.categoria ?? 'seguranca'
    adicionarRelato({
      id: `rp${Date.now()}`, categoria, tipo,
      descricao: descricao || rotulosTipo[tipo],
      lat: pino[0], lng: pino[1],
      bairroId: bairros.reduce((a, b) => (distanciaMetros(a, { lat: pino[0], lng: pino[1] }) < distanciaMetros(b, { lat: pino[0], lng: pino[1] }) ? a : b)).id,
      dataHora: quando === 'agora' ? new Date().toISOString() : new Date(Date.now() - 3600e3).toISOString(),
      expiraEm: categoria === 'iluminacao' ? null : new Date(Date.now() + 24 * 3600e3).toISOString(),
      status: 'ativo', autorId: 'usuario', anonimo,
      confirmacoes: 0, negacoes: 0, uteis: 0, comentarios: [],
    })
    toast('Alerta publicado! Obrigado por cuidar da comunidade 💚 · +5 pontos')
    navigate('/rede')
  }

  return (
    <div className="pb-6">
      <Header titulo="Reportar" voltar />
      <div className="px-4 space-y-5">
        <div className="bg-warning-soft text-warning text-xs rounded-xl px-3 py-2 flex items-center gap-2">
          <AlertTriangle size={14} /> Em caso de emergência, ligue 190 · Registre também um boletim de ocorrência
        </div>

        <div>
          <p className="font-medium text-text text-sm mb-2">O que aconteceu?</p>
          <div className="space-y-3">
            {tiposPorCategoria.map((cat) => (
              <div key={cat.categoria}>
                <p className="text-xs font-medium mb-1.5" style={{ color: corCategoria[cat.categoria] }}>{cat.rotulo}</p>
                <div className="grid grid-cols-3 gap-2">
                  {cat.tipos.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTipo(t)}
                      className={`rounded-xl p-3 flex flex-col items-center gap-1 transition-colors ${tipo === t ? 'bg-primary-soft ring-2 ring-primary' : 'bg-surface shadow-card'}`}
                    >
                      <span className="text-xl">{iconesTipo[t]}</span>
                      <span className="text-[10px] font-medium text-text text-center leading-tight">{rotulosTipo[t]}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Card>
          <p className="font-medium text-text text-sm mb-2">Onde foi? <span className="text-text-muted font-normal">(arraste o pino)</span></p>
          <div className="rounded-2xl overflow-hidden" style={{ height: 180 }}>
            <MapContainer center={pino} zoom={15} zoomControl={false} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker
                position={pino}
                draggable
                ref={marcador}
                eventHandlers={{
                  dragend: () => {
                    const m = marcador.current
                    if (m) { const ll = m.getLatLng(); setPino([ll.lat, ll.lng]) }
                  },
                }}
                icon={L.divIcon({ className: '', html: '<div style="width:18px;height:18px;border-radius:50%;background:#C8553D;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>', iconSize: [18, 18], iconAnchor: [9, 9] })}
              />
            </MapContainer>
          </div>
          <p className="text-xs text-text-muted mt-2">
            {bairros.reduce((a, b) => (distanciaMetros(a, { lat: pino[0], lng: pino[1] }) < distanciaMetros(b, { lat: pino[0], lng: pino[1] }) ? a : b)).nome}
            <button className="text-secondary ml-2" onClick={() => setPino([posicao.lat, posicao.lng])}>Usar minha localização</button>
          </p>
        </Card>

        <Select rotulo="Quando?" value={quando} onChange={(e) => setQuando(e.target.value)}>
          <option value="agora">Agora</option>
          <option value="pouco">Há pouco (última hora)</option>
          <option value="antes">Outro dia/horário</option>
        </Select>

        <TextArea
          rotulo="Detalhes (opcional)"
          placeholder="Descreva em até 280 caracteres..."
          maxLength={280}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        />
        <button className="text-xs text-secondary" onClick={() => toast('Upload de foto (simulado)')}>+ Adicionar foto</button>

        <Select rotulo="Alguém se feriu?" value={feridos} onChange={(e) => setFeridos(e.target.value)}>
          <option value="">Prefiro não dizer</option>
          <option value="nao">Não</option>
          <option value="sim">Sim</option>
        </Select>

        <Checkbox marcado={anonimo} onChange={setAnonimo}>Publicar anonimamente</Checkbox>

        <Button tamanho="lg" className="w-full" disabled={!tipo} onClick={publicar}>
          <Check size={18} /> Publicar alerta
        </Button>
      </div>
    </div>
  )
}
