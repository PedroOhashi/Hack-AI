import { NivelRisco, riscoCores, riscoRotulo } from '../theme/tokens'

export function RiskIndicator({ nivel, tamanho = 'md' }: { nivel: NivelRisco; tamanho?: 'sm' | 'md' }) {
  const cor = riscoCores[nivel]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${
        tamanho === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'
      }`}
      style={{ backgroundColor: `${cor}22`, color: nivel === 'medio' ? '#8A6D1F' : cor }}
    >
      <span className="rounded-full" style={{ width: tamanho === 'sm' ? 7 : 9, height: tamanho === 'sm' ? 7 : 9, backgroundColor: cor }} />
      Risco {riscoRotulo[nivel].toLowerCase()}
    </span>
  )
}
