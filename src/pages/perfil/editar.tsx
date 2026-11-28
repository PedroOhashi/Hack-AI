import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera } from 'lucide-react'
import { Header } from '../../components/Header'
import { Card } from '../../components/Card'
import { Button } from '../../components/Button'
import { Input, Select, TextArea } from '../../components/Form'
import { Avatar } from '../../components/Avatar'
import { useToast } from '../../components/Toast'
import { useStore } from '../../store/useStore'

export default function EditarPerfil() {
  const navigate = useNavigate()
  const toast = useToast()
  const { usuario, setUsuario } = useStore()
  const [form, setForm] = useState({
    nome: usuario.nome, sobrenome: usuario.sobrenome, telefone: usuario.telefone,
    email: usuario.email ?? '', enderecoCasa: usuario.enderecoCasa ?? '',
    enderecoTrabalho: usuario.enderecoTrabalho ?? '',
    tipoSanguineo: usuario.tipoSanguineo ?? '', alergias: usuario.alergias ?? '',
    condicoes: usuario.condicoes ?? '', observacoes: usuario.observacoes ?? '',
  })

  const salvar = () => {
    setUsuario(form)
    toast('Perfil salvo 💚')
    navigate('/perfil')
  }

  return (
    <div>
      <Header titulo="Editar perfil" voltar />
      <div className="px-4 pb-8 space-y-4">
        <div className="flex flex-col items-center gap-2 py-2">
          <div className="relative">
            <Avatar nome={`${form.nome} ${form.sobrenome}`} foto={usuario.foto} tamanho={80} />
            <button onClick={() => toast('Troca de foto simulada')} className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow">
              <Camera size={14} />
            </button>
          </div>
        </div>

        <Card className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input rotulo="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
            <Input rotulo="Sobrenome" value={form.sobrenome} onChange={(e) => setForm({ ...form, sobrenome: e.target.value })} />
          </div>
          <Input rotulo="Telefone" inputMode="tel" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
          <Input rotulo="E-mail" inputMode="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="voce@email.com" />
          <Input rotulo="Endereço de casa" value={form.enderecoCasa} onChange={(e) => setForm({ ...form, enderecoCasa: e.target.value })} placeholder="Rua, número, bairro" />
          <Input rotulo="Trabalho/estudo" value={form.enderecoTrabalho} onChange={(e) => setForm({ ...form, enderecoTrabalho: e.target.value })} />
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="font-medium text-text text-sm">Informações para emergência</p>
            <p className="text-xs text-text-muted mt-0.5">
              Só são enviadas aos seus contatos e serviços de emergência <strong>durante um alerta</strong>.
            </p>
          </div>
          <Select rotulo="Tipo sanguíneo" value={form.tipoSanguineo} onChange={(e) => setForm({ ...form, tipoSanguineo: e.target.value })}>
            <option value="">Prefiro não informar</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((t) => <option key={t}>{t}</option>)}
          </Select>
          <Input rotulo="Alergias" placeholder="Ex.: dipirona, lactose" value={form.alergias} onChange={(e) => setForm({ ...form, alergias: e.target.value })} />
          <Input rotulo="Condições de saúde relevantes" placeholder="Ex.: asma, diabetes" value={form.condicoes} onChange={(e) => setForm({ ...form, condicoes: e.target.value })} />
          <TextArea rotulo="Observações" placeholder="Algo mais que ajude numa emergência" value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} />
        </Card>

        <Button tamanho="lg" className="w-full" onClick={salvar}>Salvar</Button>
      </div>
    </div>
  )
}
