import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Hand, Lock, Trash2 } from 'lucide-react'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Form'
import { BottomSheet } from '../../components/BottomSheet'

const itens = [
  { icone: Hand, texto: 'Você escolhe quais apps conectar e pode desconectar quando quiser.' },
  { icone: Lock, texto: 'Seus dados são usados apenas para sua segurança, nunca vendidos.' },
  { icone: Eye, texto: 'Você pode ver tudo o que o agente aprendeu sobre você.' },
  { icone: Trash2, texto: 'Você pode apagar todos os seus dados a qualquer momento.' },
]

export default function Privacidade() {
  const navigate = useNavigate()
  const [concordo, setConcordo] = useState(false)
  const [termos, setTermos] = useState(false)

  return (
    <div className="flex-1 flex flex-col px-6 pt-2 pb-8">
      <h1 className="font-title font-bold text-2xl text-text">Seus dados, suas regras</h1>

      <div className="mt-6 space-y-4">
        {itens.map((item, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-soft flex items-center justify-center shrink-0">
              <item.icone size={20} className="text-primary" />
            </div>
            <p className="text-sm text-text leading-relaxed pt-2">{item.texto}</p>
          </div>
        ))}
      </div>

      <button onClick={() => setTermos(true)} className="text-sm text-secondary mt-6 self-start min-h-[44px]">
        Ler termos completos
      </button>

      <div className="mt-auto pt-6 space-y-4">
        <Checkbox marcado={concordo} onChange={setConcordo}>
          Li e concordo em compartilhar os dados que eu escolher com o Guardião.
        </Checkbox>
        <Button tamanho="lg" className="w-full" disabled={!concordo} onClick={() => navigate('/onboarding/perfil')}>
          Continuar
        </Button>
      </div>

      <BottomSheet aberto={termos} aoFechar={() => setTermos(false)} titulo="Termos de uso (exemplo)">
        <div className="text-sm text-text-muted space-y-3 leading-relaxed">
          <p>
            Este é um texto de exemplo em conformidade com a LGPD (Lei Geral de Proteção de Dados,
            Lei nº 13.709/2018). Em um produto real, aqui estariam os termos completos.
          </p>
          <p>
            O Guardião coleta apenas os dados que você autorizar, com a finalidade exclusiva de
            proteger sua segurança pessoal. Você é o titular dos seus dados e pode revogar
            consentimentos, solicitar acesso, correção ou exclusão a qualquer momento.
          </p>
          <p>
            Nenhum dado é vendido ou compartilhado com terceiros para fins comerciais. Dados de
            localização e rotina são usados apenas pelo agente de IA para detectar situações fora
            do seu padrão.
          </p>
        </div>
      </BottomSheet>
    </div>
  )
}
