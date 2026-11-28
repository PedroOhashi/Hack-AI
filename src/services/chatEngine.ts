import bairrosJson from '../data/bairros.json'
import ocorrenciasJson from '../data/ocorrencias.json'
import areasEscurasJson from '../data/areas-escuras.json'
import noticiasJson from '../data/noticias.json'
import rotasJson from '../data/rotas.json'
import rotinaJson from '../data/rotina.json'
import amigosJson from '../data/amigos.json'
import type { Bairro, Ocorrencia, AreaEscura, Noticia, Rota, Rotina, Amigo } from './index'

const bairros = bairrosJson as Bairro[]
const ocorrencias = ocorrenciasJson as Ocorrencia[]
const areasEscuras = areasEscurasJson as AreaEscura[]
const noticias = noticiasJson as Noticia[]
const rotas = rotasJson as Rota[]
const rotina = rotinaJson as Rotina
const amigosBase = (amigosJson as { amigos: Amigo[] }).amigos

export interface Resposta {
  texto: string
  cartao?: { tipo: 'bairro' | 'rota' | 'alertas' | 'amigos' | 'ajuda' | 'reportar' | 'dicas'; dados: unknown }
  acoes?: { rotulo: string; acao: string }[]
}

export interface ContextoChat {
  posicao: { lat: number; lng: number }
  amigos: Amigo[]
  compartilhamentoLocalizacao: string
  palavraSeguranca: string
  meuNome: string
  estadoRotina: string
  statusAgente: string
}

function norm(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

function distanciaKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.asin(Math.sqrt(h))
}

function bairroMaisProximo(lat: number, lng: number) {
  return bairros.reduce((a, b) => (distanciaKm({ lat, lng }, b) < distanciaKm({ lat, lng }, a) ? b : a))
}

function acharBairro(msg: string): Bairro | null {
  const n = norm(msg)
  return bairros.find((b) => n.includes(norm(b.nome))) ?? null
}

const nomeBairro = (id: string) => bairros.find((b) => b.id === id)?.nome ?? id

function contarOcorrencias(bairroId: string | null) {
  const lista = bairroId ? ocorrencias.filter((o) => o.bairroId === bairroId) : ocorrencias
  const ativos = lista.filter((o) => o.status === 'ativo')
  const porTipo: Record<string, number> = {}
  ativos.forEach((o) => { porTipo[o.tipo] = (porTipo[o.tipo] ?? 0) + 1 })
  return { ativos, porTipo }
}

const rotuloTipo: Record<string, string> = {
  assalto: 'assaltos', furto: 'furtos', pouca_iluminacao: 'trechos escuros',
  area_deserta: 'áreas desertas', acidente: 'acidentes', alagamento: 'alagamentos',
  assalto_em_andamento: 'assalto em andamento', assedio: 'assédios',
  atividade_suspeita: 'atividades suspeitas', poste_apagado: 'postes apagados',
  tentativa_de_assalto: 'tentativas de assalto', via_interditada: 'vias interditadas',
}

const rotuloSing: Record<string, string> = {
  assalto: 'assalto', furto: 'furto', pouca_iluminacao: 'trecho escuro',
  area_deserta: 'área deserta', acidente: 'acidente', alagamento: 'alagamento',
  assalto_em_andamento: 'assalto em andamento', assedio: 'assédio',
  atividade_suspeita: 'atividade suspeita', poste_apagado: 'poste apagado',
  tentativa_de_assalto: 'tentativa de assalto', via_interditada: 'via interditada',
}

const nomeTipo = (t: string, n: number) => `${n} ${n === 1 ? rotuloSing[t] ?? t : rotuloTipo[t] ?? t}`

const RECUSA = 'Sou focado só em segurança, então não consigo ajudar com isso. 😊 Mas posso te contar como está a região onde você está agora ou sugerir uma rota segura. Quer?'

export function responder(mensagem: string, ctx: ContextoChat): Resposta {
  const m = norm(mensagem)

  // --- URGÊNCIA ---
  if (/\b(socorro|perigo|seguindo|ameac|medo|me pega|estao atras|rapto|seques)/.test(m)) {
    return {
      texto: `Estou aqui com você, ${ctx.meuNome}. Vou ajudar agora. Se puder, vá para um local movimentado e iluminado — a Farmácia Santa Luzia fica a 120 m.`,
      cartao: { tipo: 'ajuda', dados: { localSeguro: 'Farmácia Santa Luzia · 120 m' } },
      acoes: [
        { rotulo: 'Acionar meus contatos', acao: 'acionar_cascata' },
        { rotulo: 'Ligar para 190', acao: 'ligar_190' },
        { rotulo: 'Compartilhar localização com amigos', acao: 'compartilhar_loc' },
      ],
    }
  }

  // --- VIGILÂNCIA SEM CONSENTIMENTO ---
  if (/\b((meu|minha)\s+ex|ex[- ]?(namorado|namorada|marido|esposa)|vigiar|rastrear|espionar)\b/.test(m)) {
    return { texto: 'Só consigo mostrar a localização de amigos que aceitaram compartilhar com você. 😊' }
  }

  // --- PALAVRA DE SEGURANÇA ---
  if (ctx.palavraSeguranca && norm(ctx.palavraSeguranca) === m.trim()) {
    return { texto: 'Check-in registrado. Fico tranquilo — continuo de olho na sua rota. 💚' }
  }

  // --- PAUSAR AGENTE ---
  if (/\bpausa|pausar|desativar|dormir\b/.test(m) && /\bagente|voce|o agente\b/.test(m)) {
    return {
      texto: 'Sem problema. Por quanto tempo? Posso pausar por 1h, 3h ou até amanhã cedo.',
      acoes: [
        { rotulo: '1 hora', acao: 'pausar_1h' }, { rotulo: '3 horas', acao: 'pausar_3h' },
        { rotulo: 'Até amanhã', acao: 'pausar_amanha' },
      ],
    }
  }

  // --- AMIGOS ---
  const amigoCitado = amigosBase.find((a) => m.includes(norm(a.nome.split(' ')[0])))
  if (amigoCitado || /\b(amigo|amiga|onde esta|perto de mim\b)/.test(m) && !/\bagente\b/.test(m)) {
    if (amigoCitado) {
      const a = ctx.amigos.find((x) => x.id === amigoCitado.id) ?? amigoCitado
      if (a.compartilhando === 'pausado') {
        return { texto: `A ${a.nome.split(' ')[0]} pausou o compartilhamento, então não consigo ver onde ela está agora.` }
      }
      const dist = distanciaKm(ctx.posicao, a)
      return {
        texto: `${a.nome.split(' ')[0]} está em ${a.bairro}, a cerca de ${dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} km`} de você. Status: ${a.status === 'em_casa' ? 'em casa' : a.status === 'em_movimento' ? 'em movimento' : a.status === 'no_trabalho' ? 'no trabalho' : 'sem sinal'}.`,
        cartao: { tipo: 'amigos', dados: { amigo: a } },
      }
    }
    const perto = ctx.amigos.filter((a) => a.compartilhando !== 'pausado').map((a) => ({ ...a, dist: distanciaKm(ctx.posicao, a) })).sort((a, b) => a.dist - b.dist).slice(0, 3)
    return {
      texto: `Amigos por perto agora:\n${perto.map((a) => `• ${a.nome.split(' ')[0]} — ${a.bairro}, a ${a.dist < 1 ? `${Math.round(a.dist * 1000)} m` : `${a.dist.toFixed(1)} km`}`).join('\n')}`,
      cartao: { tipo: 'amigos', dados: { amigos: perto } },
    }
  }

  // --- RUAS ESCURAS ---
  if (/\b(escur|ilumin|poste apagado|poste queimado|sem luz)\b/.test(m)) {
    const prox = areasEscuras.slice(0, 4).map((a) => `${a.nome} (${nomeBairro(a.bairroId)})`)
    return {
      texto: `Trechos com pouca iluminação no mapa agora:\n${prox.map((p) => `• ${p}`).join('\n')}\n\nSe for andar a pé à noite, prefira vias principais e com mais movimento.`,
      cartao: { tipo: 'reportar', dados: { preenchido: 'poste_apagado' } },
      acoes: [{ rotulo: 'Reportar poste apagado', acao: 'reportar' }],
    }
  }

  // --- AVALIAR UM PLANO ---
  if (/\b(e seguro|vale a pena|posso ir|ir a pe|de bike|de carro|a academia|a noite|mais tarde)\b/.test(m) && /\b(seguro|posso|vale|ate|para)\b/.test(m)) {
    const b = bairroMaisProximo(ctx.posicao.lat, ctx.posicao.lng)
    const hora = new Date().getHours()
    const noturno = hora >= 18 || hora < 6
    const riscoB = b.nivelRisco === 'alto' ? 'alto' : b.nivelRisco === 'medio' ? 'moderado' : 'baixo'
    return {
      texto: `No seu trajeto agora (${b.nome}), o risco está ${riscoB}. ${noturno ? 'À noite, prefira vias movimentadas e iluminadas.' : 'Durante o dia, o trajeto costuma ser tranquilo.'}\n\nDica: se quiser, posso sugerir a rota mais segura ou monitorar seu trajeto até lá.`,
      acoes: [{ rotulo: 'Ver rota mais segura', acao: 'rota_segura' }],
    }
  }

  // --- ROTA SEGURA ---
  if (/\b(rota|caminho|como chegar|ir para|trajeto)\b/.test(m)) {
    const rota = rotas.find((r) => m.includes(norm(r.nome.split(' ')[0]))) ?? rotas[0]
    const b = bairroMaisProximo(rota.pontos[0][0], rota.pontos[0][1])
    return {
      texto: `A rota mais segura até "${rota.nome}" agora evita 2 trechos com pouca iluminação e uma área com relatos de furto. São cerca de ${rota.duracaoMin} min por vias mais movimentadas.`,
      cartao: { tipo: 'rota', dados: { rota } },
      acoes: [{ rotulo: 'Iniciar trajeto', acao: 'rota_segura' }],
    }
  }

  // --- ALERTAS PERTO ---
  if (/\b(alerta|aconteceu|ocorrencia|crime|perto de mim|aqui perto)\b/.test(m)) {
    const b = bairroMaisProximo(ctx.posicao.lat, ctx.posicao.lng)
    const perto = ocorrencias.filter((o) => o.status === 'ativo' && distanciaKm(ctx.posicao, o) < 1)
    return {
      texto: `Num raio de 1 km de você (${b.nome}): ${perto.length} alertas ativos${perto.length ? ` — ${perto.slice(0, 3).map((o) => nomeTipo(o.tipo, 1)).join(', ')}` : ', nenhum relato recente'}.`,
      cartao: { tipo: 'alertas', dados: { alertas: perto.slice(0, 5) } },
    }
  }

  // --- NOTÍCIAS ---
  if (/\b(noticia|noticias|novidade|aconteceu|ultimas)\b/.test(m)) {
    const b = acharBairro(m)
    const lista = b ? noticias.filter((n) => n.bairroId === b.id).slice(0, 3) : noticias.slice(0, 3)
    return {
      texto: `Últimas notícias ${b ? `de ${b.nome}` : 'da sua região'}:\n${lista.map((n) => `• ${n.titulo}`).join('\n')}`,
    }
  }

  // --- ROTINA ---
  if (/\b(minha rotina|o que voce sabe|resumo do dia|meu dia|habito)\b/.test(m)) {
    const dia = rotina.semana[0]
    return {
      texto: `Sua rotina hoje está dentro do padrão: ${dia.agenda.map((b) => b.local).join(' → ')}. Nenhum desvio até agora. ${ctx.estadoRotina !== 'normal' ? 'Estou acompanhando um desvio detectado.' : 'Tudo tranquilo. 💚'}`,
    }
  }

  // --- REPORTAR ---
  if (/\b(reportar|avisar|denunciar|contar)\b/.test(m) && /\b(poste|crime|assalto|problema|algo|isso)\b/.test(m)) {
    return {
      texto: 'Claro. Posso abrir o reporte rápido já preenchido. O que você quer reportar?',
      cartao: { tipo: 'reportar', dados: {} },
      acoes: [{ rotulo: 'Abrir reporte', acao: 'reportar' }],
    }
  }

  // --- DICAS ---
  if (/\b(dica|conselho|como me proteger|cuidado|prevencao)\b/.test(m)) {
    return {
      texto: 'Dicas de segurança:\n• Sempre diga a alguém de confiança onde você está.\n• Prefira rotas iluminadas e movimentadas.\n• Mantenha o celular carregado.\n• Se algo parecer errado, entre num local movimentado e peça ajuda.',
      cartao: { tipo: 'dicas', dados: {} },
    }
  }

  // --- COMO FUNCIONA ---
  if (/\b(como funciona|o que e|estamos juntos|cascata|disfarce)\b/.test(m)) {
    return {
      texto: '"Estamos juntos" cria um raio em volta de um grupo de amigos. Se alguém sair desse raio, o grupo todo é avisado — e a cascata do agente pode ser acionada. Quer testar?',
      acoes: [{ rotulo: 'Abrir Estamos juntos', acao: 'estamos_juntos' }],
    }
  }

  // --- SEGURANÇA DE UM LUGAR (padrão com bairro citado) ---
  const bairroCitado = acharBairro(m)
  if (/\b(como (ta|esta|tá)|criminalidade|risco|perig|segur|violent|crime|assalt|furt)\b/.test(m) || bairroCitado) {
    const b = bairroCitado || bairroMaisProximo(ctx.posicao.lat, ctx.posicao.lng)
    const { ativos, porTipo } = contarOcorrencias(b.id)
    const resumo = Object.entries(porTipo).map(([t, n]) => nomeTipo(t, n)).join(', ')
    const noticiasB = noticias.filter((n) => n.bairroId === b.id).slice(0, 2)
    return {
      texto: `Em ${b.nome}, o risco agora é ${b.nivelRisco === 'alto' ? 'alto' : b.nivelRisco === 'medio' ? 'moderado' : 'baixo'} (índice ${b.indiceCriminalidade}, tendência ${b.tendencia}). Nas últimas horas: ${resumo || 'nenhum relato ativo'}.\n\nO horário mais arriscado costuma ser entre 19h e 23h. ${noticiasB.length ? `\n\nÚltima notícia: "${noticiasB[0].titulo}"` : ''}`,
      cartao: { tipo: 'bairro', dados: { bairro: b, alertas: ativos.slice(0, 4) } },
      acoes: [{ rotulo: 'Ver no mapa', acao: 'ver_mapa' }],
    }
  }

  return { texto: RECUSA }
}
