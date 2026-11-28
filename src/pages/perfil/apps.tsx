import { useState } from 'react'
import { Check, Loader2, Plug, RefreshCw, Unplug } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import appsJson from '../../data/apps-conectaveis.json'
import type { AppConectavel } from '../../services'

const apps = appsJson as AppConectavel[]

export default function AppsPerfil() {
  const toast = useToast()
  const { appsConectados, conectarApp, desconectarApp, permissoesApps, togglePermissaoApp } = useStore()
  const [appAberto, setAppAberto] = useState<AppConectavel | null>(null)
  const [desconectando, setDesconectando] = useState<AppConectavel | null>(null)
  const [sincronizando, setSincronizando] = useState<string | null>(null)
  const [autorizando, setAutorizando] = useState<AppConectavel | null>(null)

  const conectados = apps.filter((a) => appsConectados.includes(a.id))
  const pontos = conectados.reduce((s, a) => s + a.pontos, 0)

  const permissoesDe = (app: AppConectavel) => permissoesApps[app.id] ?? app.acessa

  const sincronizar = (id: string) => {
    setSincronizando(id)
    setTimeout(() => { setSincronizando(null); toast('Sincronizado agora') }, 1500)
  }

  return (
    <div>
      <Header titulo="Aplicativos conectados" voltar />
      <div className="px-4 pb-8 space-y-4">
        <Card variante="highlight">
          <div className="flex justify-between text-xs text-text-muted mb-1.5">
            <span>Conhecimento do agente</span>
            <span className="font-bold text-primary">{pontos}%</span>
          </div>
          <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pontos}%` }} />
          </div>
          <p className="text-xs text-text-muted mt-2">
            Cada app conectado ajuda o agente a entender melhor sua rotina.
          </p>
        </Card>

        <div className="space-y-2">
          {apps.map((app) => {
            const conectado = appsConectados.includes(app.id)
            return (
              <Card key={app.id} className="!p-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg shrink-0" style={{ backgroundColor: app.cor }}>
                    {app.icone}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text">{app.nome}</p>
                    {conectado ? (
                      <p className="text-xs text-primary flex items-center gap-1"><Check size={11} /> Conectado desde 12/11 · sync há 3 min</p>
                    ) : (
                      <p className="text-xs text-text-muted truncate">{app.aprende}</p>
                    )}
                  </div>
                  {conectado ? (
                    <Button tamanho="sm" variante="secondary" onClick={() => setAppAberto(app)}>Gerenciar</Button>
                  ) : (
                    <Button tamanho="sm" onClick={() => setAutorizando(app)}>Conectar</Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Autorização (mesmo fluxo do onboarding) */}
      <BottomSheet aberto={!!autorizando} aoFechar={() => setAutorizando(null)} titulo={autorizando ? `Conectar ${autorizando.nome}` : ''}>
        {autorizando && (
          <div>
            <p className="text-sm text-text-muted">O Guardião vai poder acessar:</p>
            <ul className="mt-2 space-y-1.5">
              {autorizando.acessa.map((p) => (
                <li key={p} className="text-sm text-text flex gap-2"><Check size={14} className="text-primary mt-0.5" /> {p}</li>
              ))}
            </ul>
            <p className="text-xs font-medium text-text mt-4">Nunca acessamos:</p>
            <ul className="mt-1 space-y-1">
              {autorizando.naoAcessa.map((p) => (
                <li key={p} className="text-xs text-text-muted flex gap-2">✕ {p}</li>
              ))}
            </ul>
            <Button className="w-full mt-5" onClick={() => {
              conectarApp(autorizando.id)
              setAutorizando(null)
              toast(`${autorizando.nome} conectado!`)
            }}>
              Autorizar
            </Button>
          </div>
        )}
      </BottomSheet>

      {/* Gerenciar app conectado */}
      <BottomSheet aberto={!!appAberto} aoFechar={() => setAppAberto(null)} titulo={appAberto?.nome ?? ''}>
        {appAberto && (
          <div>
            <p className="text-xs font-medium text-text-muted mb-2">O que o agente usa deste app</p>
            <div className="space-y-2 mb-4">
              {appAberto.acessa.map((perm) => (
                <div key={perm} className="flex items-center justify-between">
                  <span className="text-sm text-text">{perm}</span>
                  <Toggle
                    ligado={permissoesDe(appAberto).includes(perm)}
                    onChange={() => togglePermissaoApp(appAberto.id, perm)}
                    rotulo={perm}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variante="secondary" className="flex-1" onClick={() => sincronizar(appAberto.id)} disabled={!!sincronizando}>
                {sincronizando === appAberto.id ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                Sincronizar agora
              </Button>
              <Button variante="danger" className="flex-1" onClick={() => { setDesconectando(appAberto); setAppAberto(null) }}>
                <Unplug size={14} /> Desconectar
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Confirmar desconexão */}
      <BottomSheet aberto={!!desconectando} aoFechar={() => setDesconectando(null)} titulo={`Desconectar ${desconectando?.nome}?`}>
        {desconectando && (
          <div>
            <p className="text-sm text-text-muted">
              Sem o {desconectando.nome}, o agente terá menos informação sobre {desconectando.aprende.toLowerCase()}.
            </p>
            <div className="space-y-2 mt-4">
              <Button variante="danger" className="w-full" onClick={() => { desconectarApp(desconectando.id); setDesconectando(null); toast(`${desconectando.nome} desconectado`) }}>
                Desconectar mesmo assim
              </Button>
              <Button variante="secondary" className="w-full" onClick={() => setDesconectando(null)}>Manter conectado</Button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
