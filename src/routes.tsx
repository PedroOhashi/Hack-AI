import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { PhoneFrame } from './components/PhoneFrame'
import { BottomNav } from './components/BottomNav'
import Componentes from './pages/componentes'
import Inicio from './pages/inicio'
import OnboardingLayout, { PASSOS } from './pages/onboarding/Layout'
import BoasVindas from './pages/onboarding/BoasVindas'
import ComoFunciona from './pages/onboarding/ComoFunciona'
import Privacidade from './pages/onboarding/Privacidade'
import PerfilOnboarding from './pages/onboarding/Perfil'
import ConectarApps from './pages/onboarding/ConectarApps'
import Contatos from './pages/onboarding/Contatos'
import CascataOnboarding from './pages/onboarding/Cascata'
import Palavra from './pages/onboarding/Palavra'
import Concluido from './pages/onboarding/Concluido'
import { useStore } from './store/useStore'

const Rede = lazy(() => import('./pages/rede'))
const Reportar = lazy(() => import('./pages/rede/reportar'))
const RotaSegura = lazy(() => import('./pages/rede/rota-segura'))
const Regiao = lazy(() => import('./pages/rede/regiao'))
const Membro = lazy(() => import('./pages/rede/membro'))
const NoticiaDetalhe = lazy(() => import('./pages/rede/NoticiaDetalhe'))
const Agente = lazy(() => import('./pages/agente'))
const AgenteComoFunciona = lazy(() => import('./pages/agente/como-funciona'))
const Cascata = lazy(() => import('./pages/cascata'))
const Chat = lazy(() => import('./pages/chat'))
const Disfarce = lazy(() => import('./pages/chat/disfarce'))
const Amigos = lazy(() => import('./pages/amigos'))
const EstamosJuntosNovo = lazy(() => import('./pages/amigos/estamos-juntos-novo'))
const EstamosJuntosSessao = lazy(() => import('./pages/amigos/estamos-juntos-sessao'))
const Perfil = lazy(() => import('./pages/perfil'))
const EditarPerfil = lazy(() => import('./pages/perfil/editar'))
const ContatosPerfil = lazy(() => import('./pages/perfil/contatos'))
const AppsPerfil = lazy(() => import('./pages/perfil/apps'))
const CascataPerfil = lazy(() => import('./pages/perfil/cascata'))
const PalavrasPerfil = lazy(() => import('./pages/perfil/palavras'))
const SensibilidadePerfil = lazy(() => import('./pages/perfil/sensibilidade'))
const AmigosPerfil = lazy(() => import('./pages/perfil/amigos'))
const DisfarcePerfil = lazy(() => import('./pages/perfil/disfarce'))
const NotificacoesPerfil = lazy(() => import('./pages/perfil/notificacoes'))
const PrivacidadePerfil = lazy(() => import('./pages/perfil/privacidade'))
const AjudaPerfil = lazy(() => import('./pages/perfil/ajuda'))
const SobrePerfil = lazy(() => import('./pages/perfil/sobre'))

function Carregando() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <p className="text-sm text-text-muted">Carregando…</p>
    </div>
  )
}

function ExigirOnboarding() {
  const onboardingConcluido = useStore((s) => s.onboardingConcluido)
  const location = useLocation()
  // No modo disfarce nada da interface do Guardião pode aparecer.
  const esconderNav = location.pathname === '/chat/disfarce'
  if (!onboardingConcluido) return <Navigate to="/onboarding" replace />
  return (
    <div className="flex flex-col min-h-full">
      <div className="flex-1">
        <Suspense fallback={<Carregando />}>
          <Outlet />
        </Suspense>
      </div>
      {!esconderNav && <BottomNav />}
    </div>
  )
}

function RedirecionarNoticias() {
  const params = new URLSearchParams(window.location.search)
  params.set('visao', 'noticias')
  return <Navigate to={`/rede?${params}`} replace />
}

function RetomarOnboarding() {
  const passo = useStore((s) => s.onboardingPasso)
  const destino = PASSOS[Math.min(Math.max(passo, 1), PASSOS.length) - 1]
  return <Navigate to={`/onboarding/${destino}`} replace />
}

export default function App() {
  const location = useLocation()
  return (
    <PhoneFrame>
      <div key={location.pathname} className="min-h-full">
        <Routes location={location}>
          <Route path="/onboarding" element={<OnboardingLayout />}>
            <Route index element={<RetomarOnboarding />} />
            <Route path="boas-vindas" element={<BoasVindas />} />
            <Route path="como-funciona" element={<ComoFunciona />} />
            <Route path="privacidade" element={<Privacidade />} />
            <Route path="perfil" element={<PerfilOnboarding />} />
            <Route path="conectar-apps" element={<ConectarApps />} />
            <Route path="contatos" element={<Contatos />} />
            <Route path="cascata" element={<CascataOnboarding />} />
            <Route path="palavra" element={<Palavra />} />
            <Route path="concluido" element={<Concluido />} />
          </Route>

          <Route element={<ExigirOnboarding />}>
            <Route path="/inicio" element={<Inicio />} />
            <Route path="/rede" element={<Rede />} />
            <Route path="/rede/regiao/:id" element={<Regiao />} />
            <Route path="/rede/membro/:id" element={<Membro />} />
            <Route path="/rede/reportar" element={<Reportar />} />
            <Route path="/rede/rota-segura" element={<RotaSegura />} />
            <Route path="/noticias" element={<RedirecionarNoticias />} />
            <Route path="/noticias/:id" element={<NoticiaDetalhe />} />
            <Route path="/agente" element={<Agente />} />
            <Route path="/agente/como-funciona" element={<AgenteComoFunciona />} />
            <Route path="/cascata" element={<Cascata />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/chat/disfarce" element={<Disfarce />} />
            <Route path="/amigos" element={<Amigos />} />
            <Route path="/amigos/estamos-juntos/novo" element={<EstamosJuntosNovo />} />
            <Route path="/amigos/estamos-juntos/:id" element={<EstamosJuntosSessao />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/perfil/editar" element={<EditarPerfil />} />
            <Route path="/perfil/contatos" element={<ContatosPerfil />} />
            <Route path="/perfil/apps" element={<AppsPerfil />} />
            <Route path="/perfil/cascata" element={<CascataPerfil />} />
            <Route path="/perfil/palavras" element={<PalavrasPerfil />} />
            <Route path="/perfil/sensibilidade" element={<SensibilidadePerfil />} />
            <Route path="/perfil/amigos" element={<AmigosPerfil />} />
            <Route path="/perfil/disfarce" element={<DisfarcePerfil />} />
            <Route path="/perfil/notificacoes" element={<NotificacoesPerfil />} />
            <Route path="/perfil/privacidade" element={<PrivacidadePerfil />} />
            <Route path="/perfil/ajuda" element={<AjudaPerfil />} />
            <Route path="/perfil/sobre" element={<SobrePerfil />} />
            <Route path="/componentes" element={<Componentes />} />
          </Route>

          <Route path="*" element={<Navigate to="/inicio" replace />} />
        </Routes>
      </div>
    </PhoneFrame>
  )
}
