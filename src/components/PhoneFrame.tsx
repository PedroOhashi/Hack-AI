import { ReactNode } from 'react'

// No computador, mostra uma moldura de celular. No celular, ocupa a tela toda.
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center md:py-8">
      <div
        className="relative w-full h-[100dvh] md:h-[844px] md:max-w-[390px] md:rounded-[2.5rem] md:border-[10px] md:border-text md:shadow-2xl overflow-hidden bg-background"
      >
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-text rounded-b-2xl z-50" />
        <div className="phone-scroll h-full overflow-y-auto bg-background">{children}</div>
      </div>
    </div>
  )
}
