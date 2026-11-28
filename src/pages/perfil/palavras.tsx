import { useState } from 'react'
import { Eye, EyeOff, KeyRound, PhoneCall } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { BottomSheet } from '../../components/BottomSheet'
import { Input } from '../../components/Form'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

export default function PalavrasPerfil() {
  const toast = useToast()
  const { palavraSeguranca, palavraCoacao, setPalavras } = useStore()
  const [ver, setVer] = useState(false)
  const [atual, setAtual] = useState('')
  const [nova, setNova] = useState('')
  const [novaCoacao, setNovaCoacao] = useState('')
  const [erro, setErro] = useState('')
  const [praticar, setPraticar] = useState(false)
  const [tentativa, setTentativa] = useState('')
  const [resultado, setResultado] = useState<'ok' | 'erro' | null>(null)

  const salvar = () => {
    if (atual.trim() !== palavraSeguranca) return setErro('A palavra atual não confere')
    if (!nova.trim() && !novaCoacao.trim()) return setErro('Altere ao menos uma palavra')
    if (novaCoacao.trim() && novaCoacao.trim() === (nova.trim() || palavraSeguranca))
      return setErro('As duas palavras precisam ser diferentes')
    setPalavras(nova.trim() || palavraSeguranca, novaCoacao.trim() || palavraCoacao)
    setErro('')
    setAtual(''); setNova(''); setNovaCoacao('')
    toast('Palavras atualizadas 💚')
  }

  const praticarEnvio = () => {
    const p = tentativa.trim().toLowerCase()
    if (!p) return
    if (p === palavraSeguranca.toLowerCase()) setResultado('ok')
    else setResultado('erro')
    setTentativa('')
  }

  return (
    <div>
      <Header titulo="Palavras de segurança" voltar />
      <div className="px-4 pb-8 space-y-4">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium text-text text-sm">Palavra de segurança</p>
              <p className="text-xs text-text-muted mt-1">
                Quando a IA liga, ela pede essa palavra para confirmar que é você e que está tudo bem.
                <br />Ex.: "Oi, Ana. Pode me dizer sua palavra de segurança?"
              </p>
              <p className="font-mono text-sm text-text mt-2 bg-surface-muted/60 rounded-lg px-3 py-2 inline-block">
                {ver ? palavraSeguranca || '—' : '••••••••'}
              </p>
            </div>
            <button onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar' : 'Mostrar'} className="p-2 text-text-muted">
              {ver ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm">Palavra de coação</p>
          <p className="text-xs text-text-muted mt-1">
            Se você estiver sendo forçado(a) a dizer que está bem, diga esta palavra. O agente parece
            encerrar o alerta, mas avisa seus contatos em silêncio.
          </p>
          <p className="font-mono text-sm text-text mt-2 bg-surface-muted/60 rounded-lg px-3 py-2 inline-block">
            {ver ? palavraCoacao || 'não configurada' : '••••••••'}
          </p>
        </Card>

        <Card>
          <p className="font-medium text-text text-sm mb-3">Alterar palavras</p>
          <div className="space-y-3">
            <Input rotulo="Palavra de segurança atual" placeholder="Digite para confirmar que é você" value={atual} onChange={(e) => { setAtual(e.target.value); setErro('') }} />
            <Input rotulo="Nova palavra de segurança" placeholder="Deixe vazio para manter" value={nova} onChange={(e) => setNova(e.target.value)} />
            <Input rotulo="Nova palavra de coação" placeholder="Deixe vazio para manter" value={novaCoacao} onChange={(e) => setNovaCoacao(e.target.value)} />
            {erro && <p className="text-sm text-danger">{erro}</p>}
            <Button className="w-full" onClick={salvar} disabled={!atual.trim()}>
              <KeyRound size={15} /> Salvar alterações
            </Button>
          </div>
        </Card>

        <Button variante="secondary" className="w-full" onClick={() => { setPraticar(true); setResultado(null) }}>
          <PhoneCall size={15} /> Praticar a palavra
        </Button>
      </div>

      <BottomSheet aberto={praticar} aoFechar={() => setPraticar(false)} titulo="Treino — ligação simulada">
        <div className="bg-primary-soft rounded-xl p-3 text-sm text-text mb-4">
          🗣️ "Oi, {useStore.getState().usuario.nome || 'Ana'}! Sou o Guardião. Percebi uma mudança na
          sua rota. Pode me dizer sua palavra de segurança?"
        </div>
        <p className="text-xs text-text-muted mb-3">Este treino não aciona ninguém — é só para você praticar.</p>
        <div className="flex gap-2">
          <Input placeholder="Sua palavra de segurança" value={tentativa} onChange={(e) => { setTentativa(e.target.value); setResultado(null) }} onKeyDown={(e) => e.key === 'Enter' && praticarEnvio()} className="flex-1" />
          <Button onClick={praticarEnvio}>Falar</Button>
        </div>
        {resultado === 'ok' && <p className="text-sm text-primary mt-3">✓ Palavra correta! Em uma ligação real, eu encerraria a verificação.</p>}
        {resultado === 'erro' && <p className="text-sm text-danger mt-3">Palavra incorreta. Em uma ligação real, eu tentaria de novo ou acionaria seus contatos.</p>}
      </BottomSheet>
    </div>
  )
}
