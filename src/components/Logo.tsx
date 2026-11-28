export function LogoMarca({ tamanho = 40 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 48 48" fill="none" aria-label="Guardião">
      <path
        d="M24 4C24 4 8 9 8 20c0 12 8.7 20.4 16 24 7.3-3.6 16-12 16-24 0-11-16-16-16-16Z"
        fill="#3A8E8C"
      />
      <path
        d="M24 33s-8-5.4-8-11a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 32 22c0 5.6-8 11-8 11Z"
        fill="#E3F1F0"
      />
    </svg>
  )
}

export function Logo({ tamanho = 40, comNome = true }: { tamanho?: number; comNome?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <LogoMarca tamanho={tamanho} />
      {comNome && (
        <span className="font-title font-800 text-text" style={{ fontSize: tamanho * 0.55, fontWeight: 800 }}>
          Guardião
        </span>
      )}
    </div>
  )
}
