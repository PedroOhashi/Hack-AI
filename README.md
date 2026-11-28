# Guardião

O **Guardião** é um protótipo de aplicativo de segurança pessoal. A ideia: você conecta os
aplicativos que já usa (WhatsApp, Uber, Waze, Google Maps, Agenda, localização do celular) e um
**agente de IA** roda em segundo plano aprendendo sua rotina. Se algo sair bruscamente do normal —
uma rota diferente, um horário estranho — o agente reage em cascata: primeiro uma notificação,
depois uma ligação da IA e, se você não responder, seus contatos de segurança e a emergência.

O app também tem uma **rede social de segurança**: um mapa colaborativo (estilo Waze) onde a
comunidade reporta assaltos, acidentes e áreas escuras, notícias por bairro, um chat com o agente
(com "modo disfarce") e uma aba de amigos com localização e o recurso "Estamos juntos". Nesta fase
o agente **não funciona de verdade**: tudo é simulado com dados de exemplo da cidade do Recife.

> Este é um projeto de demonstração. Nenhum dado é real ou sai do seu computador.

📐 **Como funcionaria de verdade?** Veja [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) —
a arquitetura técnica completa, com diagramas (integrações, motor de risco, cascata, LGPD e custos).

---

## 🎬 Roteiro de demonstração (5 minutos)

Passo a passo para apresentar o app:

1. **Resetar a demo** (seção 4 abaixo) → percorra o **onboarding** rapidinho, destacando a
   tela **Conectar apps** (autorizar → "Conectando…" → medidor de conhecimento do agente).
2. **Início** → mostre o card de status do agente e o **botão de pânico**
   (segure 3 segundos → começa a cascata).
3. **Mapa** (`/rede`) → alertas estilo Waze (assalto, acidente, áreas escuras). Toque num
   ícone para ver **o que significa e o que está acontecendo na região**; mostre o
   **reporte rápido**, o "Ainda está lá?" (voto em toggle) e a **rota segura**. Depois
   troque para o feed da **Comunidade**.
4. **Notícias** → painel do bairro e aba "Para você" com as notícias da sua rotina.
5. **Agente** (`/agente`) → aba Rotina (o que ele aprendeu), aba Fontes (apps conectados)
   e a página "Como funciona".
6. **Chat** → pergunte "Como está o Pina à noite?" e, em seguida, algo fora do tema
   (ex.: "me indica um filme") para ver a **recusa gentil**. Depois ative o
   **modo disfarce**: diga "liga como se fosse minha mãe" → ligação falsa com voz
   feminina → responda pelo teclado e use a frase de socorro.
7. **Amigos** → mapa de amigos com selos (a pé, em casa, bateria). Crie um
   **"Estamos juntos"** e, pelo painel do apresentador, faça um amigo **sair do raio**
   → notificação → sem resposta → cascata.
8. **Cascata** (`/cascata`) → cenário "Desvio de rota à noite" deixando o usuário sem
   responder até a **Etapa 3** (contatos acionados). Depois repita e use a
   **palavra de coação** para mostrar o acionamento **silencioso**.

### Galeria

| Início | Mapa | Cascata |
|---|---|---|
| ![Início](docs/telas/inicio/inicio-1.png) | ![Mapa](docs/telas/rede/mapa.png) | ![Cascata](docs/telas/cascata/deteccao.png) |

| Chat | Disfarce | Amigos |
|---|---|---|
| ![Chat](docs/telas/chat/chat.png) | ![Disfarce](docs/telas/chat/disfarce.png) | ![Amigos](docs/telas/amigos/mapa.png) |

| Perfil | Privacidade | Estamos juntos |
|---|---|---|
| ![Perfil](docs/telas/perfil/perfil.png) | ![Privacidade](docs/telas/perfil/privacidade.png) | ![Estamos juntos](docs/telas/amigos/nova-sessao.png) |

GIFs das interações: [`docs/telas/cascata/cascata.gif`](docs/telas/cascata/cascata.gif) ·
[`docs/telas/chat/chat.gif`](docs/telas/chat/chat.gif) ·
[`docs/telas/amigos/sair-do-raio.gif`](docs/telas/amigos/sair-do-raio.gif).

---

## 1. Instalando o Node.js

O projeto precisa do **Node.js** instalado (versão 18 ou superior). É ele que roda o aplicativo.

- **Windows**: acesse <https://nodejs.org>, clique no botão verde "LTS" para baixar o instalador,
  abra o arquivo baixado e clique em "Next" até o fim.
- **Mac**: a mesma coisa — baixe o instalador em <https://nodejs.org> (versão LTS) e siga o
  assistente. Se preferir usar o Homebrew: `brew install node`.

Para conferir se deu certo, abra o terminal (no Windows, o "Prompt de Comando" ou "PowerShell") e digite:

```
node --version
```

Se aparecer algo como `v20.x.x`, está instalado.

## 2. Baixando o projeto e rodando

1. Baixe este projeto (botão verde "Code" → "Download ZIP" no GitHub) e descompacte a pasta.
2. Abra o terminal **dentro da pasta do projeto**:
   - **Windows**: abra a pasta no Explorador de Arquivos, clique em "Arquivo" → "Abrir o Windows
     PowerShell" (ou digite `cmd` na barra de endereço e aperte Enter).
   - **Mac**: no Finder, clique com o botão direito na pasta → "Serviços" → "Novo Terminal na Pasta".
3. No terminal, rode os dois comandos abaixo (o primeiro só precisa ser feito uma vez):

```
npm install
npm run dev
```

## 3. Abrindo no navegador

Depois do `npm run dev`, o terminal vai mostrar um endereço como `http://localhost:5173`.
Abra esse endereço no navegador.

No computador, o app aparece dentro de uma **moldura de celular**. Para ver como ficaria em um
celular de verdade:

- **Chrome**: aperte `F12` (ou `Cmd+Option+I` no Mac) e clique no ícone de celular/tablet
  ("Toggle device toolbar").

## 4. Resetar a demonstração

O app salva suas escolhas no navegador (no `localStorage`). Para recomeçar do zero, use
**Perfil → Resetar demonstração** dentro do próprio app — ou limpe pelo navegador:

1. Abra o app, aperte `F12` para abrir as ferramentas de desenvolvedor.
2. Na aba **Console**, digite: `localStorage.clear()` e aperte Enter.
3. Recarregue a página (`F5`). O onboarding aparecerá de novo.

## 5. Publicando de graça na internet

Para que qualquer pessoa abra o app num link (sem instalar nada), use a **Vercel**
(ou Netlify) — as duas têm plano gratuito:

1. Crie uma conta gratuita em <https://vercel.com> (pode entrar com a conta do GitHub).
2. Suba este projeto para um repositório no GitHub (site do GitHub → "New repository" →
   siga as instruções que ele mostra no terminal).
3. Na Vercel, clique em **"Add New… → Project"**, escolha o repositório do Guardião e
   clique em **"Deploy"**. A Vercel detecta sozinha que é um projeto Vite.
4. Em menos de um minuto ela mostra um link tipo `https://guardiao.vercel.app` —
   pronto, o app está no ar e pode ser aberto até no celular.

> Para testar o build de produção localmente: `npm run build` e depois `npm run preview`.

## 6. Entendendo as pastas

```
instrucoes/        -> as etapas do projeto (o "plano de obra")
src/
  assets/          -> imagens e logo
  components/      -> peças reutilizáveis da interface (botões, cards, mapa...)
  data/            -> dados de exemplo (arquivos .json), fingindo ser um banco de dados
  pages/           -> uma pasta para cada tela do app
  services/        -> funções que leem os dados de exemplo (simulando uma API real)
  store/           -> a "memória" do app (o que você configurou, salva no navegador)
  theme/           -> cores e tipografia do app
docs/
  telas/           -> prints das telas de cada etapa
```

### Páginas úteis

- `/` → abre o app (se for a primeira vez, cai no onboarding).
- `/componentes` → vitrine com todos os componentes visuais, para conferência.
- As pastas `instrucoes/` descrevem cada etapa do projeto (11 no total).
