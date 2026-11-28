import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogoMarca } from '../../components/Logo'
import { Button } from '../../components/Button'
import { useToast } from '../../components/Toast'

export default function BoasVindas() {
  const navigate = useNavigate()
  const toast = useToast()

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <LogoMarca tamanho={96} />
      </motion.div>

      <h1 className="font-title font-bold text-2xl text-text mt-8">Olá! Eu sou o Guardião.</h1>
      <p className="text-text-muted mt-3 leading-relaxed">
        Vou aprender sua rotina para cuidar de você nos momentos em que algo sair do normal.
      </p>

      <svg viewBox="0 0 200 90" className="w-56 mt-8" aria-hidden>
        <ellipse cx="100" cy="45" rx="82" ry="40" fill="#E3F1F0" />
        <path d="M100 22c0 0-26 8-26 26 0 15 12 24 26 30 14-6 26-15 26-30 0-18-26-26-26-26Z" fill="#3A8E8C" opacity="0.25" />
        <circle cx="100" cy="34" r="7" fill="#2F3437" />
        <rect x="93" y="42" width="14" height="22" rx="7" fill="#2F3437" />
        <path d="M80 78h40" stroke="#3A8E8C" strokeWidth="3" strokeLinecap="round" />
      </svg>

      <div className="w-full mt-8 space-y-3">
        <Button tamanho="lg" className="w-full" onClick={() => navigate('/onboarding/como-funciona')}>
          Começar
        </Button>
        <button onClick={() => toast('Em breve')} className="text-sm text-secondary w-full py-2 min-h-[44px]">
          Já tenho conta
        </button>
      </div>
    </div>
  )
}
