// Gera prints das telas para docs/telas usando o Chrome instalado (puppeteer-core).
// Uso: com `npm run dev` rodando, execute `node scripts/screenshots.mjs`
import puppeteer from 'puppeteer-core'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BASE = 'http://localhost:5173'
const OUT = new URL('../docs/telas/', import.meta.url).pathname

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })

const shot = async (path, file, wait = 900) => {
  await page.goto(BASE + path, { waitUntil: 'networkidle0' })
  await new Promise((r) => setTimeout(r, wait))
  await page.screenshot({ path: `${OUT}${file}` })
  console.log('ok', file)
}

await shot('/onboarding/boas-vindas', 'onboarding/01-boas-vindas.png')
await shot('/onboarding/como-funciona', 'onboarding/02-como-funciona.png')
await shot('/onboarding/privacidade', 'onboarding/03-privacidade.png')
await shot('/onboarding/perfil', 'onboarding/04-perfil.png')
await shot('/onboarding/conectar-apps', 'onboarding/05-conectar-apps.png')
await shot('/onboarding/contatos', 'onboarding/06-contatos.png')
await shot('/onboarding/cascata', 'onboarding/07-cascata.png')
await shot('/onboarding/palavra', 'onboarding/08-palavra.png')
await shot('/onboarding/concluido', 'onboarding/09-concluido.png')

await page.goto(BASE + '/onboarding/boas-vindas', { waitUntil: 'domcontentloaded' })
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('guardiao-store') ?? '{}')
  s.state = { ...(s.state ?? {}), onboardingConcluido: true, statusAgente: 'ativo' }
  s.state.usuario = { ...(s.state.usuario ?? {}), nome: 'Ana' }
  localStorage.setItem('guardiao-store', JSON.stringify(s))
})

await shot('/inicio', 'inicio/inicio-1.png', 1600)

// Etapas 4–9
await shot('/rede', 'rede/mapa.png', 2200)
await shot('/rede?visao=comunidade', 'rede/comunidade.png', 1200)
await shot('/rede?visao=noticias', 'noticias/lista.png', 1200)
await shot('/rede/reportar', 'rede/reportar.png', 1400)
await shot('/rede/rota-segura', 'rede/rota-segura.png', 2200)
await shot('/noticias/n1', 'noticias/detalhe.png', 1200)
await shot('/agente', 'agente/rotina.png', 1200)
await shot('/agente/como-funciona', 'agente/como-funciona.png', 1200)
await shot('/cascata', 'cascata/deteccao.png', 1500)
await shot('/cascata?inicio=etapa3', 'cascata/etapa3.png', 3500)
await shot('/chat', 'chat/chat.png', 1400)
await shot('/chat/disfarce', 'chat/disfarce.png', 3500)
await shot('/amigos', 'amigos/mapa.png', 2200)
await shot('/amigos/estamos-juntos/novo', 'amigos/nova-sessao.png', 1600)

// Etapa 10 — Perfil
await shot('/perfil', 'perfil/perfil.png', 1400)
await shot('/perfil/contatos', 'perfil/contatos.png', 1200)
await shot('/perfil/apps', 'perfil/apps.png', 1200)
await shot('/perfil/cascata', 'perfil/cascata.png', 1200)
await shot('/perfil/palavras', 'perfil/palavras.png', 1200)
await shot('/perfil/sensibilidade', 'perfil/sensibilidade.png', 1200)
await shot('/perfil/disfarce', 'perfil/disfarce.png', 1200)
await shot('/perfil/privacidade', 'perfil/privacidade.png', 1200)
await shot('/perfil/ajuda', 'perfil/ajuda.png', 1200)
await shot('/rede/membro/me', 'perfil/membro-me.png', 1400)

await browser.close()
console.log('fim')
