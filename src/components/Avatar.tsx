const coresAvatar = ['#3A8E8C', '#5B7DB1', '#E07A5F', '#7FB685', '#8A6D8E', '#C8553D']

export function Avatar({ nome, foto, tamanho = 40 }: { nome: string; foto?: string | null; tamanho?: number }) {
  if (foto) {
    return <img src={foto} alt={nome} className="rounded-full object-cover" style={{ width: tamanho, height: tamanho }} />
  }
  const iniciais = nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
  const cor = coresAvatar[nome.length % coresAvatar.length]
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-semibold"
      style={{ width: tamanho, height: tamanho, backgroundColor: cor, fontSize: tamanho * 0.38 }}
      aria-label={nome}
    >
      {iniciais}
    </div>
  )
}
