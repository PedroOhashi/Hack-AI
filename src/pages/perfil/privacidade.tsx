import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Download, Eye, FileJson, ShieldCheck, Trash2 } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Input, Select, Toggle } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import { rotina } from '../../services'

function resumoCategoria(s: ReturnType<typeof useStore.getState>) {
  return [
    { chave: 'local', titulo: 'Dados de localização', linhas: [`${rotina.locais.length} lugares frequentes`, `rotina de ${rotina.semana.length} dias mapeada`, 'Histórico: 30 dias simulados'], amostra: '12/02 07:20 — deixou Casa (Graças)' },
    { chave: 'apps', titulo: 'Apps conectados', linhas: [`${s.appsConectados.length} apps autorizados`], amostra: s.appsConectados.map((a) => a).join(', ') || 'nenhum' },
    { chave: 'relatos', titulo: 'Relatos que você fez', linhas: [`${s.relatosDoUsuario.length} relatos`], amostra: s.relatosDoUsuario[0]?.descricao?.slice(0, 60) ?? 'nenhum ainda' },
    { chave: 'chat', titulo: 'Histórico do chat', linhas: [`${s.conversaChat.length} mensagens`], amostra: s.conversaChat[0]?.texto?.slice(0, 60) ?? 'vazio' },
    { chave: 'grupo', titulo: 'Grupo de amigos', linhas: [`${s.amigos.length} amigos`, `${s.sessoesEstamosJuntos.length} sessões`], amostra: s.amigos.map((a) => a.nome).join(', ') },
    { chave: 'agente', titulo: 'Atividade do agente', linhas: [`${s.eventosAgente.length} eventos`], amostra: s.eventosAgente[0]?.motivo ?? 'sem eventos' },
    { chave: 'emergencia', titulo: 'Dados de emergência', linhas: ['Informações médicas só saem durante um alerta'], amostra: s.usuario.tipoSanguineo ? `Tipo sanguíneo ${s.usuario.tipoSanguineo}` : 'não informado' },
  ]
}

export default function PrivacidadePerfil() {
  const navigate = useNavigate()
  const toast = useToast()
  const store = useStore()
  const { retencaoDias, setRetencaoDias, processamentoLocal, setProcessamentoLocal, resetarTudo } = store

  const [aberta, setAberta] = useState<string | null>(null)
  const [apagarLocal, setApagarLocal] = useState(false)
  const [apagarTudo, setApagarTudo] = useState(false)
  const [confirmTexto, setConfirmTexto] = useState('')

  const categorias = resumoCategoria(store)

  const exportar = () => {
    const dados = { exportadoEm: new Date().toISOString(), usuario: store.usuario, contatosSeguranca: store.contatosSeguranca, configCascata: store.configCascata, appsConectados: store.appsConectados, amigos: store.amigos, relatos: store.relatosDoUsuario, conversaChat: store.conversaChat, eventosAgente: store.eventosAgente, sessoes: store.sessoesEstamosJuntos }
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'guardiao-meus-dados.json'
    a.click()
    URL.revokeObjectURL(url)
    toast('Seus dados foram exportados em JSON')
  }

  return (
    <div>
      <Header titulo="Privacidade e dados" voltar />
      <div className="px-4 pb-8 space-y-4">
        <Card variante="highlight">
          <p className="font-medium text-text text-sm flex items-center gap-2"><ShieldCheck size={15} className="text-primary" /> O que o Guardião sabe sobre você</p>
          <p className="text-xs text-text-muted mt-1">
            7 tipos de dados · tudo salvo neste aparelho durante a demonstração · nada vai para servidores.
          </p>
        </Card>

        <Card className="!p-0 overflow-hidden">
          {categorias.map((c, i) => (
            <div key={c.chave} className={i > 0 ? 'border-t border-surface-muted/60' : ''}>
              <button onClick={() => setAberta(aberta === c.chave ? null : c.chave)} className="w-full flex items-center gap-3 px-4 py-3 text-left">
                <Eye size={15} className="text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text">{c.titulo}</p>
                  <p className="text-xs text-text-muted truncate">{c.linhas.join(' · ')}</p>
                </div>
                <ChevronDown size={15} className={`text-text-muted transition-transform ${aberta === c.chave ? 'rotate-180' : ''}`} />
              </button>
              {aberta === c.chave && (
                <div className="px-4 pb-3">
                  <p className="text-xs text-text-muted bg-surface-muted/50 rounded-lg px-3 py-2 font-mono">{c.amostra}</p>
                </div>
              )}
            </div>
          ))}
        </Card>

        <Card>
          <p className="font-medium text-text text-sm">Retenção de dados</p>
          <p className="text-xs text-text-muted mt-0.5 mb-2">Guardar o histórico de localização por:</p>
          <Select value={retencaoDias} onChange={(e) => setRetencaoDias(Number(e.target.value))}>
            {[7, 30, 90].map((d) => <option key={d} value={d}>{d} dias</option>)}
          </Select>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div className="flex-1 pr-3">
              <p className="text-sm font-medium text-text">Processamento local</p>
              <p className="text-xs text-text-muted mt-0.5">Quando possível, processar no aparelho em vez de enviar.</p>
            </div>
            <Toggle ligado={processamentoLocal} onChange={setProcessamentoLocal} rotulo="Processamento local" />
          </div>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm mb-3">Quem vê o quê</p>
          <div className="space-y-2.5 text-sm">
            {[
              ['Localização em tempo real', 'Seus amigos (nos modos escolhidos) e contatos durante um alerta'],
              ['Bairro onde mora', 'Visível para você; na comunidade, seus relatos mostram só o bairro'],
              ['Nome e foto', 'Amigos e comunidade (em relatos públicos)'],
              ['Rotina e lugares frequentes', 'Só você e o agente'],
              ['Informações de emergência', 'Contatos e serviços, apenas durante um alerta'],
            ].map(([q, r]) => (
              <div key={q}>
                <p className="text-text">{q}</p>
                <p className="text-xs text-text-muted">{r}</p>
              </div>
            ))}
          </div>
        </Card>

        <Button variante="secondary" className="w-full" onClick={exportar}>
          <FileJson size={15} /> Exportar meus dados (JSON)
        </Button>
        <Button variante="secondary" className="w-full" onClick={() => setApagarLocal(true)}>
          <Trash2 size={15} /> Apagar histórico de localização
        </Button>
        <button onClick={() => setApagarTudo(true)} className="w-full py-3 text-sm text-danger font-medium flex items-center justify-center gap-1.5">
          <Download size={14} className="hidden" /> Apagar todos os meus dados
        </button>

        <p className="text-[11px] text-text-muted text-center">
          Seus direitos pela LGPD: acesso, correção, portabilidade e exclusão — todos disponíveis nesta tela.
        </p>
      </div>

      <BottomSheet aberto={apagarLocal} aoFechar={() => setApagarLocal(false)} titulo="Apagar histórico de localização?">
        <p className="text-sm text-text-muted">Remove os últimos {retencaoDias} dias de trajetos. O agente vai reaprender sua rotina a partir de hoje.</p>
        <div className="space-y-2 mt-4">
          <Button variante="danger" className="w-full" onClick={() => { setApagarLocal(false); toast('Histórico de localização apagado') }}>Apagar</Button>
          <Button variante="secondary" className="w-full" onClick={() => setApagarLocal(false)}>Cancelar</Button>
        </div>
      </BottomSheet>

      <BottomSheet aberto={apagarTudo} aoFechar={() => { setApagarTudo(false); setConfirmTexto('') }} titulo="Apagar TODOS os meus dados?">
        <p className="text-sm text-text-muted">
          Isso apaga perfil, contatos, rotina, chat, relatos e amigos. Essa ação não pode ser desfeita.
        </p>
        <p className="text-sm text-text mt-3 mb-2">Digite <strong>APAGAR</strong> para confirmar:</p>
        <Input value={confirmTexto} onChange={(e) => setConfirmTexto(e.target.value)} placeholder="APAGAR" />
        <div className="space-y-2 mt-4">
          <Button variante="danger" className="w-full" disabled={confirmTexto !== 'APAGAR'} onClick={() => { resetarTudo(); navigate('/onboarding/boas-vindas') }}>
            Apagar tudo e recomeçar
          </Button>
          <Button variante="secondary" className="w-full" onClick={() => { setApagarTudo(false); setConfirmTexto('') }}>Cancelar</Button>
        </div>
      </BottomSheet>
    </div>
  )
}
