import { Copy, Trash2 } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Avatar } from '../../components/Avatar'
import { Select, Slider, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

const modos: [string, string][] = [
  ['sempre', 'Sempre'],
  ['temporario', 'Por período'],
  ['trajetos', 'Só durante trajetos'],
]

export default function AmigosPerfil() {
  const toast = useToast()
  const { amigos, removerAmigo, preferenciasJuntos, setPreferenciasJuntos } = useStore()
  const codigo = 'GUARD-4F7K'

  return (
    <div>
      <Header titulo="Amigos e compartilhamento" voltar />
      <div className="px-4 pb-8 space-y-4">
        <Card>
          <p className="font-medium text-text text-sm">Compartilhamento padrão com novos amigos</p>
          <p className="text-xs text-text-muted mt-0.5 mb-3">Você pode ajustar amigo por amigo na tela Amigos.</p>
          <Select value={'sempre'} onChange={() => toast('Preferência salva')}>
            {modos.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
          </Select>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm mb-3">Meu código</p>
          <div className="flex items-center gap-4">
            <div className="bg-white p-2.5 rounded-xl border border-surface-muted">
              <QRCodeSVG value={codigo} size={80} />
            </div>
            <div className="flex-1">
              <p className="font-mono font-bold text-lg text-text">{codigo}</p>
              <p className="text-xs text-text-muted">Mostre ou envie para adicionarem você.</p>
              <Button variante="secondary" tamanho="sm" className="mt-2" onClick={() => { navigator.clipboard?.writeText(codigo); toast('Código copiado') }}>
                <Copy size={13} /> Copiar
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm mb-3">Amigos ({amigos.length})</p>
          <div className="space-y-1">
            {amigos.map((a) => (
              <div key={a.id} className="flex items-center gap-3 py-1.5">
                <Avatar nome={a.nome} foto={a.foto} tamanho={36} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text truncate">{a.nome}</p>
                  <p className="text-xs text-text-muted">{modos.find(([v]) => v === a.compartilhando)?.[1]}</p>
                </div>
                <button onClick={() => { removerAmigo(a.id); toast(`${a.nome} removido(a)`) }} className="p-2 text-text-muted hover:text-danger" aria-label={`Remover ${a.nome}`}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            {amigos.length === 0 && <p className="text-xs text-text-muted py-2">Você ainda não tem amigos no Guardião.</p>}
          </div>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm mb-3">Estamos juntos — padrões</p>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-text">Raio padrão</span>
                <span className="text-text-muted">{preferenciasJuntos.raioPadrao} m</span>
              </div>
              <Slider valor={preferenciasJuntos.raioPadrao} onChange={(v) => setPreferenciasJuntos({ raioPadrao: v })} min={100} max={1000} passo={50} />
            </div>
            {([
              ['perguntarAoSair', 'Perguntar quando alguém sair do raio'],
              ['cascataSemResposta', 'Iniciar cascata se não responder'],
              ['avisarAmigosAlerta', 'Avisar amigos durante um alerta meu'],
            ] as const).map(([k, r]) => (
              <div key={k} className="flex items-center justify-between">
                <span className="text-sm text-text flex-1 pr-3">{r}</span>
                <Toggle ligado={preferenciasJuntos[k]} onChange={(v) => setPreferenciasJuntos({ [k]: v })} rotulo={r} />
              </div>
            ))}
            {preferenciasJuntos.cascataSemResposta && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-text">Esperar</span>
                <Select value={preferenciasJuntos.esperaMin} onChange={(e) => setPreferenciasJuntos({ esperaMin: Number(e.target.value) })} className="w-24">
                  {[2, 5, 10].map((m) => <option key={m} value={m}>{m} min</option>)}
                </Select>
                <span className="text-sm text-text-muted">antes da cascata</span>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
