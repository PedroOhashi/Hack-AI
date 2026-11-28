import { useNavigate } from 'react-router-dom'
import {
  Bell, ChevronRight, Drama, KeyRound, LogOut, MapPin, Pencil, PhoneCall,
  Plug, RefreshCcw, ShieldCheck, Siren, SlidersHorizontal, Star, Users,
} from 'lucide-react'
import { useState } from 'react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Avatar } from '../../components/Avatar'
import { BottomSheet } from '../../components/BottomSheet'
import { Button } from '../../components/Button'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'
import appsJson from '../../data/apps-conectaveis.json'

export default function Perfil() {
  const navigate = useNavigate()
  const toast = useToast()
  const {
    usuario, appsConectados, contatosSeguranca, configCascata, palavraSeguranca,
    compartilhamentoLocalizacao, amigos, configDisfarce, statusAgente, relatosDoUsuario,
    resetarTudo,
  } = useStore()

  const [resetAberto, setResetAberto] = useState(false)
  const nome = usuario.nome || 'Ana'
  const bairro = 'Graças'

  const secoes: { icone: React.ReactNode; titulo: string; sub: string; para: string }[] = [
    { icone: <PhoneCall size={18} />, titulo: 'Contatos de segurança', sub: `${contatosSeguranca.length} contato${contatosSeguranca.length === 1 ? '' : 's'} · Emergência 190 ${configCascata.servicosEmergencia.policia ? 'ativada' : 'desativada'}`, para: '/perfil/contatos' },
    { icone: <Plug size={18} />, titulo: 'Aplicativos conectados', sub: `${appsConectados.length} de ${appsJson.length} conectados`, para: '/perfil/apps' },
    { icone: <Siren size={18} />, titulo: 'Cascata de segurança', sub: `Notificação ${configCascata.esperaNotificacaoMin} min · Ligação ${configCascata.esperaLigacaoMin} min`, para: '/perfil/cascata' },
    { icone: <KeyRound size={18} />, titulo: 'Palavras de segurança', sub: palavraSeguranca ? 'Configuradas' : 'Não configuradas', para: '/perfil/palavras' },
    { icone: <SlidersHorizontal size={18} />, titulo: 'Sensibilidade e horários', sub: configCascata.sensibilidade === 'tranquilo' ? 'Tranquilo' : configCascata.sensibilidade === 'atento' ? 'Atento' : 'Equilibrado', para: '/perfil/sensibilidade' },
    { icone: <ShieldCheck size={18} />, titulo: 'Meu agente', sub: 'Rotina, lugares, rotas e fontes', para: '/agente' },
    { icone: <Users size={18} />, titulo: 'Amigos e compartilhamento', sub: compartilhamentoLocalizacao === 'pausado' ? 'Compartilhamento pausado' : `Compartilhando com ${amigos.filter((a) => a.compartilhando !== 'pausado').length} amigos`, para: '/perfil/amigos' },
    { icone: <Drama size={18} />, titulo: 'Chat e modo disfarce', sub: `Persona: ${configDisfarce.nomeChamada || 'Mãe'} · voz ${configDisfarce.voz}`, para: '/perfil/disfarce' },
    { icone: <Bell size={18} />, titulo: 'Notificações', sub: 'Alertas, amigos e resumo semanal', para: '/perfil/notificacoes' },
    { icone: <MapPin size={18} />, titulo: 'Privacidade e dados', sub: 'Exportar, retenção e exclusão', para: '/perfil/privacidade' },
  ]

  return (
    <div>
      <Header titulo="Perfil" />
      <div className="px-4 pb-8 space-y-3">
        {/* Cabeçalho do perfil */}
        <Card className="flex items-center gap-4">
          <Avatar nome={`${nome} ${usuario.sobrenome}`} foto={usuario.foto} tamanho={64} />
          <div className="flex-1 min-w-0">
            <p className="font-title font-bold text-lg text-text">{nome} {usuario.sobrenome}</p>
            <p className="text-xs text-text-muted">{usuario.telefone || '(81) 9 8888-0000'} · {bairro}, Recife</p>
          </div>
          <Button tamanho="sm" variante="secondary" onClick={() => navigate('/perfil/editar')}>
            <Pencil size={13} /> Editar
          </Button>
        </Card>

        {/* Reputação na comunidade */}
        <Card onClick={() => navigate('/rede/membro/me')}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-warning/15 flex items-center justify-center"><Star size={20} className="text-warning" /></div>
            <div className="flex-1">
              <p className="font-medium text-text text-sm">Guardiã do bairro</p>
              <p className="text-xs text-text-muted">Reputação 82 · {relatosDoUsuario.length + 3} relatos feitos</p>
            </div>
            <ChevronRight size={16} className="text-text-muted" />
          </div>
        </Card>

        {/* Resumo de proteção */}
        <Card variante="highlight">
          <p className="text-xs font-medium text-text-muted mb-1">Sua proteção</p>
          <p className="text-sm text-text">
            Agente {statusAgente === 'pausado' ? 'pausado' : 'ativo'} · {appsConectados.length} apps conectados ·{' '}
            {contatosSeguranca.length} contatos · Cascata: {configCascata.esperaNotificacaoMin} min → {configCascata.esperaLigacaoMin} min
          </p>
        </Card>

        {/* Seções */}
        <Card className="!p-0 overflow-hidden">
          {secoes.map((s, i) => (
            <button key={s.titulo} onClick={() => navigate(s.para)} className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-surface-muted/40 ${i > 0 ? 'border-t border-surface-muted/60' : ''}`}>
              <span className="w-9 h-9 rounded-full bg-primary-soft flex items-center justify-center text-primary shrink-0">{s.icone}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-medium text-text">{s.titulo}</span>
                <span className="block text-xs text-text-muted truncate">{s.sub}</span>
              </span>
              <ChevronRight size={16} className="text-text-muted shrink-0" />
            </button>
          ))}
        </Card>

        <Card className="!p-0 overflow-hidden">
          {[
            { titulo: 'Ajuda e "Como funciona"', sub: 'Perguntas frequentes e suporte', para: '/perfil/ajuda' },
            { titulo: 'Sobre o Guardião', sub: 'Versão e propósito do projeto', para: '/perfil/sobre' },
          ].map((s, i) => (
            <button key={s.titulo} onClick={() => navigate(s.para)} className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-surface-muted/40 ${i > 0 ? 'border-t border-surface-muted/60' : ''}`}>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-medium text-text">{s.titulo}</span>
                <span className="block text-xs text-text-muted truncate">{s.sub}</span>
              </span>
              <ChevronRight size={16} className="text-text-muted shrink-0" />
            </button>
          ))}
        </Card>

        {/* Rodapé */}
        <div className="pt-2 space-y-1">
          <button onClick={() => navigate('/onboarding/boas-vindas')} className="w-full py-3 text-sm text-secondary font-medium">
            Refazer configuração inicial
          </button>
          <button onClick={() => setResetAberto(true)} className="w-full py-3 text-sm text-warning font-medium flex items-center justify-center gap-1.5">
            <RefreshCcw size={14} /> Resetar demonstração
          </button>
          <button onClick={() => toast('Logout simulado — seus dados ficam salvos no aparelho')} className="w-full py-3 text-sm text-text-muted flex items-center justify-center gap-1.5">
            <LogOut size={14} /> Sair
          </button>
        </div>
      </div>

      <BottomSheet aberto={resetAberto} aoFechar={() => setResetAberto(false)} titulo="Resetar demonstração?">
        <p className="text-sm text-text-muted">
          Isso apaga todas as configurações, contatos, conversas e dados da demonstração,
          e volta para a tela de boas-vindas.
        </p>
        <div className="space-y-2 mt-4">
          <Button variante="danger" className="w-full" onClick={() => { resetarTudo(); navigate('/onboarding/boas-vindas') }}>
            Sim, resetar tudo
          </Button>
          <Button variante="secondary" className="w-full" onClick={() => setResetAberto(false)}>Cancelar</Button>
        </div>
      </BottomSheet>
    </div>
  )
}
