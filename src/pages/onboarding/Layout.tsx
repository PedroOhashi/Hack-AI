import { useEffect } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft } from 'lucide-react'
import { ProgressSteps } from '../../components/ProgressSteps'
import { useStore } from '../../store/useStore'

export const PASSOS = [
  'boas-vindas',
  'como-funciona',
  'privacidade',
  'perfil',
  'conectar-apps',
  'contatos',
  'cascata',
  'palavra',
  'concluido',
] as const

export default function OnboardingLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { onboardingConcluido, setOnboardingPasso } = useStore()
  const atual = PASSOS.findIndex((p) => location.pathname.endsWith(p)) + 1

  useEffect(() => {
    if (atual > 0) setOnboardingPasso(atual)
  }, [atual, setOnboardingPasso])

  if (onboardingConcluido) return <Navigate to="/inicio" replace />

  return (
    <div className="min-h-full flex flex-col bg-background">
      <div className="px-4 pt-6 pb-2 flex items-center gap-3">
        {atual > 1 ? (
          <button
            onClick={() => navigate(`/onboarding/${PASSOS[atual - 2]}`)}
            aria-label="Voltar"
            className="w-11 h-11 -ml-2 flex items-center justify-center rounded-full text-text hover:bg-surface-muted transition-colors shrink-0"
          >
            <ChevronLeft size={24} />
          </button>
        ) : (
          <div className="w-11 shrink-0" />
        )}
        <div className="flex-1">
          <ProgressSteps total={PASSOS.length} atual={atual} />
        </div>
        <div className="w-11 shrink-0 text-right text-xs text-text-muted">{atual}/{PASSOS.length}</div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -32 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="flex-1 flex flex-col"
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
