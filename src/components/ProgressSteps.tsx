export function ProgressSteps({ total, atual }: { total: number; atual: number }) {
  return (
    <div className="flex gap-1.5" role="progressbar" aria-valuenow={atual} aria-valuemin={0} aria-valuemax={total}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className="h-1 flex-1 rounded-full overflow-hidden bg-surface-muted">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: i < atual ? '100%' : '0%' }}
          />
        </div>
      ))}
    </div>
  )
}
