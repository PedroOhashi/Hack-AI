// Gera GIFs das interações principais para docs/telas (frames de PNG montados com gifenc).
// Uso: com `npm run dev` rodando, execute `node scripts/videos.mjs`
import puppeteer from 'puppeteer-core'
import { PNG } from 'pngjs'
import gifenc from 'gifenc'
const { GIFEncoder, quantize, applyPalette } = gifenc
import fs from 'node:fs'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BASE = 'http://localhost:5173'
const OUT = new URL('../docs/telas/', import.meta.url).pathname

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 700, deviceScaleFactor: 1 })
page.setDefaultTimeout(15000)

const espera = (ms) => new Promise((r) => setTimeout(r, ms))

const preparar = async () => {
  await page.goto(BASE + '/onboarding/boas-vindas', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('guardiao-store') ?? '{}')
    s.state = { ...(s.state ?? {}), onboardingConcluido: true, statusAgente: 'ativo' }
    s.state.usuario = { ...(s.state.usuario ?? {}), nome: 'Ana' }
    s.state.conversaChat = []
    localStorage.setItem('guardiao-store', JSON.stringify(s))
  })
}

const clicarTexto = async (texto) => {
  await page.evaluate((t) => {
    const el = [...document.querySelectorAll('button')].find((b) => b.textContent.includes(t))
    el?.click()
  }, texto)
}

// Captura frames enquanto executa `acao` e salva um GIF (~4 fps).
async function gravarGif(arquivo, duracaoMs, acao) {
  const frames = []
  const inicio = Date.now()
  const promessa = acao()
  while (Date.now() - inicio < duracaoMs) {
    frames.push(await page.screenshot({ type: 'png' }))
    await espera(250)
  }
  await promessa.catch(() => {})
  const gif = GIFEncoder()
  for (const f of frames) {
    const png = PNG.sync.read(f)
    const palette = quantize(png.data, 256)
    const idx = applyPalette(png.data, palette)
    gif.writeFrame(idx, png.width, png.height, { palette, delay: 250 })
  }
  gif.finish()
  fs.writeFileSync(arquivo, gif.bytes())
  console.log('ok', arquivo, `(${frames.length} frames)`)
}

await preparar()

// 1) Cascata: passo 0 → notificação
await page.goto(BASE + '/cascata', { waitUntil: 'networkidle0' })
await gravarGif(`${OUT}cascata/cascata.gif`, 10000, () => espera(10000))

// 2) Chat: pergunta + resposta com card
await page.goto(BASE + '/chat', { waitUntil: 'networkidle0' })
await espera(800)
await gravarGif(`${OUT}chat/chat.gif`, 6000, async () => {
  await clicarTexto('Como está a segurança no Pina')
  await espera(5000)
})

// 3) Amigos: criar sessão + alguém sai do raio
await page.goto(BASE + '/amigos/estamos-juntos/novo', { waitUntil: 'networkidle0' })
await espera(800)
await page.evaluate(() => {
  const bs = [...document.querySelectorAll('button')]
  bs.find((b) => b.textContent.includes('Lucas Andrade'))?.click()
  bs.find((b) => b.textContent.includes('Bia Santana'))?.click()
  bs.find((b) => b.textContent.includes('Começar'))?.click()
})
await espera(3500)
await gravarGif(`${OUT}amigos/sair-do-raio.gif`, 9000, async () => {
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Painel' || b.textContent === '🎬')
    btn?.click()
  })
  await espera(500)
  await clicarTexto('sair do raio')
  await espera(7000)
})

await browser.close()
console.log('fim')
