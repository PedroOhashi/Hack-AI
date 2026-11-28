import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera } from 'lucide-react'
import { Button } from '../../components/Button'
import { Input } from '../../components/Form'
import { Avatar } from '../../components/Avatar'
import { useStore } from '../../store/useStore'

function mascararTelefone(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export default function PerfilOnboarding() {
  const navigate = useNavigate()
  const { usuario, setUsuario } = useStore()
  const [erros, setErros] = useState<Record<string, string>>({})

  const telefoneValido = usuario.telefone.replace(/\D/g, '').length >= 10

  const continuar = () => {
    const e: Record<string, string> = {}
    if (!usuario.nome.trim()) e.nome = 'Conta pra gente como te chamar'
    if (!telefoneValido) e.telefone = 'Telefone incompleto'
    setErros(e)
    if (Object.keys(e).length === 0) navigate('/onboarding/conectar-apps')
  }

  return (
    <div className="flex-1 flex flex-col px-6 pt-2 pb-8">
      <h1 className="font-title font-bold text-2xl text-text">Sobre você</h1>
      <p className="text-text-muted text-sm mt-1">Só o básico para eu saber quem você é.</p>

      <div className="flex justify-center my-6">
        <div className="relative">
          <Avatar nome={usuario.nome || 'Você'} tamanho={88} />
          <button
            aria-label="Adicionar foto"
            className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center shadow"
          >
            <Camera size={16} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <Input
          rotulo="Nome *"
          placeholder="Como posso te chamar?"
          value={usuario.nome}
          erro={erros.nome}
          onChange={(e) => setUsuario({ nome: e.target.value })}
        />
        <Input
          rotulo="Telefone *"
          placeholder="(81) 99999-0000"
          inputMode="tel"
          value={usuario.telefone}
          erro={erros.telefone}
          onChange={(e) => setUsuario({ telefone: mascararTelefone(e.target.value) })}
        />
        <div className="pt-2">
          <p className="text-xs text-text-muted mb-3">
            Isso ajuda o agente a aprender mais rápido (opcional)
          </p>
          <div className="space-y-4">
            <Input
              rotulo="Endereço de casa"
              placeholder="Rua, bairro..."
              value={usuario.enderecoCasa ?? ''}
              onChange={(e) => setUsuario({ enderecoCasa: e.target.value })}
            />
            <Input
              rotulo="Trabalho ou estudo"
              placeholder="Rua, bairro..."
              value={usuario.enderecoTrabalho ?? ''}
              onChange={(e) => setUsuario({ enderecoTrabalho: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6">
        <Button tamanho="lg" className="w-full" onClick={continuar}>
          Continuar
        </Button>
      </div>
    </div>
  )
}
