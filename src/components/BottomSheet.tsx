import { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export function BottomSheet({
  aberto,
  aoFechar,
  titulo,
  children,
  telaCheia = false,
}: {
  aberto: boolean
  aoFechar: () => void
  titulo?: string
  children: ReactNode
  telaCheia?: boolean
}) {
  return (
    <AnimatePresence>
      {aberto && (
        <>
          <motion.div
            className="fixed inset-0 bg-text/40 z-[1100]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={aoFechar}
          />
          <motion.div
            className={`fixed inset-x-0 bottom-0 mx-auto w-full md:max-w-[390px] bg-surface rounded-t-3xl z-[1110] overflow-hidden flex flex-col ${telaCheia ? 'h-[92%]' : 'max-h-[85%]'}`}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'tween', duration: 0.28, ease: 'easeOut' }}
          >
            <div className="pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1 rounded-full bg-surface-muted" />
            </div>
            {(titulo || true) && (
              <div className="px-5 pb-2 flex items-center justify-between">
                <h3 className="font-title font-bold text-lg text-text">{titulo}</h3>
                <button
                  onClick={aoFechar}
                  aria-label="Fechar"
                  className="w-9 h-9 flex items-center justify-center rounded-full text-text-muted hover:bg-surface-muted"
                >
                  <X size={20} />
                </button>
              </div>
            )}
            <div className="px-5 pb-8 overflow-y-auto">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export const Modal = BottomSheet
