# Guardião — Segurança Comunitária e Proteção Pessoal com IA

> **"Quando pedir ajuda é difícil ou perigoso demais, o app pede por você."**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Leaflet](https://img.shields.io/badge/Mapas-Leaflet%20%2B%20OSM-199900?logo=leaflet&logoColor=white)](https://leafletjs.com)
[![Zustand](https://img.shields.io/badge/Estado-Zustand%205-443E38)](https://zustand-demo.pmnd.rs)
[![LGPD](https://img.shields.io/badge/Privacidade-LGPD%20by%20Design-065A82)](#52-privacidade-lgpd-e-mitigação-de-riscos)

### Demonstração em Ação (GIFs reais do app)

| Cascata de Segurança (3 Etapas) | Chat com IA + Modo Disfarce | Modo "Estamos Juntos" (Sair do Raio) |
| :---: | :---: | :---: |
| ![Cascata de segurança](docs/telas/cascata/cascata.gif) | ![Chat e modo disfarce](docs/telas/chat/chat.gif) | ![Sair do raio no Estamos juntos](docs/telas/amigos/sair-do-raio.gif) |

### ⚡ Como Rodar o Projeto (3 comandos — zero `.env`)

> **Testado e verificado:** requer apenas **Node.js 18+** (recomendado 20 LTS) e **Git**. Nenhuma variável de ambiente, Docker ou chave paga de API é necessária para rodar a demonstração local.

```bash
git clone -b dev2 https://github.com/PedroOhashi/Hack-AI.git
cd Hack-AI
npm install
npm run dev
```

Abra **`http://localhost:5173`** no navegador (com o áudio ligado para ouvir a voz da IA). Para o roteiro guiado completo de testes, variáveis de produção e build, veja a **[Seção 8 — Passo a Passo para Testar do Zero](#8-passo-a-passo-para-testar-do-zero-guia-para-jurados)**.

> **Nota sobre a demonstração:** Este repositório contém o protótipo navegável completo do **Guardião** (30+ telas interativas com dados simulados da cidade do Recife e síntese de voz real no navegador). Nenhum dado real sai do seu computador. Para a arquitetura técnica completa de produção (integrações, DBSCAN, motor de risco, telefonia/LLM, LGPD e custos), consulte [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

---

## Sumário

1. [O que é o projeto?](#1-o-que-é-o-projeto)
2. [Qual o impacto?](#2-qual-o-impacto)
3. [O que tem de inovador?](#3-o-que-tem-de-inovador)
4. [Galeria de Telas (por Fluxo)](#4-galeria-de-telas-por-fluxo)
5. [Como seria aplicado na vida real?](#5-como-seria-aplicado-na-vida-real)
6. [Ferramentas, Modelos e APIs Utilizadas](#6-ferramentas-modelos-e-apis-utilizadas)
7. [Exemplos de Utilização Real do Código](#7-exemplos-de-utilização-real-do-código)
8. [Passo a Passo para Testar do Zero (Guia para Jurados)](#8-passo-a-passo-para-testar-do-zero-guia-para-jurados)
9. [Estrutura do Repositório e Documentação Complementar](#9-estrutura-do-repositório-e-documentação-complementar)

---

## 1. O que é o projeto?

O **Guardião** é um aplicativo de **segurança comunitária e proteção pessoal proativa com Inteligência Artificial**, desenhado para atuar em toda a jornada de segurança — da prevenção cotidiana até emergências em que a vítima não consegue pedir ajuda abertamente.

### O problema e a dor
Todos os dias, milhões de pessoas ficam expostas a pequenos crimes cotidianos (furtos, assaltos, trechos mal iluminados) e a situações graves (violência doméstica com agressor por perto, sequestro, desvios de trajeto em corridas de app, desaparecimentos e quedas/acidentes). A dor central é a **impotência diante do risco** causada por três lacunas:

1. **Informação fragmentada e sem previsibilidade:** relatos de crimes e ruas perigosas ficam espalhados em grupos de mensagens e boatos sem verificação, sem histórico e sem georreferenciamento útil para desviar do perigo.
2. **Desconexão de quem está por perto:** amigos, familiares e moradores da região não ficam sabendo a tempo quando alguém próximo corre risco ou se afasta de um grupo.
3. **Dependência de ação manual na hora da crise:** aplicativos tradicionais exigem que a vítima aperte um botão de pânico ou faça uma ligação — algo impossível ou perigoso quando o agressor está observando o celular ou a pessoa está inconsciente.

### Como o Guardião resolve isso
O aplicativo combina **proteção pessoal autônoma** e **inteligência comunitária** em uma única interface:

- **Agente de IA em Segundo Plano + Cascata de Segurança:** o usuário conecta, com consentimento granular, os apps que já usa (*Localização, Google Agenda, Google Maps, Waze, Uber, WhatsApp e Smartwatch*). O agente aprende a rotina semanal e, ao detectar uma anomalia (desvio de rota, parada incomum, desvio de Uber, queda), reage em **cascata de 3 etapas**: **Etapa 1** (notificação discreta) → **Etapa 2** (ligação da IA com voz pedindo a palavra de segurança — ou acionamento silencioso com a **palavra de coação**) → **Etapa 3** (acionamento dos contatos de confiança com localização ao vivo e serviços de emergência).
- **Chat com o Agente + Modo Disfarce (Ligação Falsa com Voz):** chat focado exclusivamente em segurança (consulta de risco por bairro, rotas seguras, alertas próximos, localização consentida de amigos, recusa gentil fora de escopo e protocolo de urgência). Em situações de ameaça, o **Modo Disfarce** oculta totalmente a interface do Guardião e simula uma ligação real com uma persona configurada (ex.: *"Mãe"* com voz feminina via síntese de voz), aceitando respostas por teclado (`1 = sim`, `2 = não`) e **frase de socorro disfarçada** para escalada silenciosa.
- **Rede de Segurança Comunitária e Notícias por Bairro:** mapa colaborativo estilo Waze com alertas categorizados (*Segurança, Trânsito, Iluminação*), faixas de **áreas escuras**, validação comunitária (*"Ainda está lá / Não está mais lá"*), **Rota Segura** (evitando trechos críticos), feed da comunidade com reputação e painel de **notícias por bairro**.
- **Amigos e Modo "Estamos Juntos" (Geofencing Dinâmico):** mapa consentido de amigos com status (em casa, em movimento, bateria) e sessões em grupo com **raio de proximidade** — se qualquer integrante sair do perímetro (calculado via fórmula de Haversine), o grupo é alertado e, sem resposta, a cascata do agente é acionada.

---

## 2. Qual o impacto?

O Guardião entrega impacto prático em três níveis:

- **Salvamento de tempo crítico em emergências silenciosas:** protege vítimas sob coação, violência doméstica, desvio de corrida ou inconsciência — agindo automaticamente quando pedir ajuda de forma explícita é inviável.
- **Prevenção de pequenos crimes e violência urbana cotidiana:** transforma relatos dispersos em inteligência geolocalizada (*mapa estilo Waze, trechos escuros, índice de risco por bairro e rota segura*), ajudando cidadãos a evitar áreas críticas antes de sair de casa.
- **Proteção coletiva e tranquilidade sem ansiedade:** fortalece redes de amigos, famílias e bairros com check-ins simples, acompanhamento bilateral consentido e geofencing para saídas noturnas, eventos, shoppings e viagens.

### Públicos beneficiados

| Camada | Público | Principal Dor | Como o Guardião Ajuda |
|---|---|---|---|
| **Principal** | Mulheres em deslocamento noturno ou risco de violência doméstica | Impossibilidade de pedir ajuda com o agressor próximo | Modo disfarce (ligação falsa com voz), palavra de coação silenciosa e cascata automática |
| **Principal** | Moradores, estudantes, motoristas de app e trabalhadores urbanos | Exposição diária a furtos, assaltos e ruas mal iluminadas | Mapa estilo Waze, áreas escuras, rota segura e detecção de desvio de trajeto |
| **Principal** | Pais e responsáveis por crianças, adolescentes e idosos | Medo de desaparecimento, atrasos inesperados ou emergências | Círculo de contatos, modo *"Estamos Juntos"* e alertas de rotina |
| **Secundário** | Grupos de amigos, condomínios, associações de bairro e comércios | Falta de visibilidade confiável sobre a região e sobre quem amam | Compartilhamento consentido, feed comunitário com reputação e notícias por bairro |
| **Ecossistema** | Guardas municipais, órgãos públicos, ONGs e seguradoras | Falta de dados geolocalizados estruturados (ex.: iluminação pública e pontos críticos) | Cruzamento futuro com dados abertos (SDS/prefeituras) e canais de emergência |

---

## 3. O que tem de inovador?

1. **Cascata inteligente que age sem botão e reduz falsos alarmes:** máquina de estados auditável que cruza múltiplos sinais (desvio de rota, horário, agenda, área de risco, smartwatch) e escalona gradualmente com níveis configuráveis de sensibilidade (*Tranquilo*, *Equilibrado*, *Atento*).
2. **Dupla camada de discrição anti-coação:** tanto na **Cascata** (palavra de coação que finge encerrar o alerta dizendo *"Que bom! Tenha uma boa noite."* enquanto aciona os contatos em silêncio) quanto no **Modo Disfarce** (remove até a barra de navegação do app e simula uma ligação com voz natural + respostas discretas pelo teclado `1/2`).
3. **Assistente conversacional com guarda de escopo e proteção ética:** recusa perguntas fora de segurança, bloqueia pedidos de vigilância sem consentimento (*"Só consigo mostrar a localização de amigos que aceitaram compartilhar com você"*) e ativa protocolo imediato de urgência.
4. **Geofencing dinâmico de grupo ("Estamos Juntos"):** calcula distâncias em tempo real via Haversine com zona de aviso em 80% do raio (`dentro` → `saindo` → `fora`), integrando saída sem resposta diretamente à cascata de segurança.
5. **Prevenção + Comunidade + IA + Privacidade LGPD no mesmo produto:** transparência granular sobre o que cada app acessa e *não* acessa, retenção configurável (7/30/90 dias), portabilidade real em **JSON exportável** e exclusão completa com confirmação `"APAGAR"`.

### Comparativo com soluções atuais

| Capacidade / Diferencial | Apps de Emergência Comuns | Apps de Notícias / Crime | Guardião |
|---|---|---|---|
| Age sem a vítima precisar apertar botão | Não | Não | **Sim (Agente + Cascata)** |
| Palavra de coação silenciosa + Modo Disfarce com voz | Não | Não | **Sim (Discrição absoluta)** |
| Escalonamento gradual em 3 etapas (menos falsos alarmes) | Não | Não | **Sim (Máquina de estados)** |
| Modo *"Estamos Juntos"* (geofencing de grupo) | Não | Não | **Sim (Haversine)** |
| Mapa estilo Waze + áreas escuras + rota segura | Não | Parcial | **Sim (Leaflet + Comunidade)** |
| Notícias por bairro + chat de segurança com IA | Não | Parcial | **Sim (Escopo seguro)** |
| Controle granular de privacidade, exportação JSON e exclusão LGPD | Variável | Variável | **Nativo** |

### Máquina de estados da Cascata de Segurança

```mermaid
stateDiagram-v2
    [*] --> MONITORANDO
    MONITORANDO --> DETECCAO : risco ≥ limite
    DETECCAO --> NOTIFICACAO : sinais confirmados
    NOTIFICACAO --> LIGACAO : sem resposta (esperaNotificacaoMin)
    NOTIFICACAO --> MONITORANDO : usuário toca "estou bem"
    LIGACAO --> MONITORANDO : palavra de segurança correta
    LIGACAO --> LIGACAO : palavra errada (tenta 2x)
    LIGACAO --> ALERTA_SILENCIOSO : palavra de coação
    LIGACAO --> ACIONAMENTO : não atende (esperaLigacaoMin)
    ACIONAMENTO --> ENCERRAMENTO : contato confirma resgate
    ALERTA_SILENCIOSO --> ENCERRAMENTO : contato acionado em silêncio
    ENCERRAMENTO --> MONITORANDO : evento registrado no histórico
```

---

## 4. Galeria de Telas (por Fluxo)

Todas as capturas abaixo foram geradas diretamente da aplicação real em `docs/telas/`.

### Onboarding e Configuração Inicial
| Boas-vindas | Conectar Apps (Consentimento Granular) | Palavra de Segurança e Coação |
| :---: | :---: | :---: |
| ![Boas-vindas](docs/telas/onboarding/01-boas-vindas.png) | ![Conectar apps](docs/telas/onboarding/05-conectar-apps.png) | ![Palavras](docs/telas/onboarding/08-palavra.png) |

### Início, Mapa Colaborativo (Waze) e Rota Segura
| Tela Início (Status + Pânico 3s) | Mapa de Alertas e Áreas Escuras | Rota Segura |
| :---: | :---: | :---: |
| ![Início](docs/telas/inicio/inicio-1.png) | ![Mapa](docs/telas/rede/mapa.png) | ![Rota segura](docs/telas/rede/rota-segura.png) |

### Comunidade, Reporte Rápido e Notícias por Bairro
| Feed da Comunidade | Reporte Rápido | Notícias por Bairro |
| :---: | :---: | :---: |
| ![Comunidade](docs/telas/rede/comunidade.png) | ![Reportar](docs/telas/rede/reportar.png) | ![Notícias](docs/telas/noticias/lista.png) |

### Agente de IA, Rotina Aprendida e Cascata de Segurança
| Rotina Aprendida pelo Agente | Detecção de Anomalia (Passo 0) | Acionamento de Contatos (Etapa 3) |
| :---: | :---: | :---: |
| ![Rotina do agente](docs/telas/agente/rotina.png) | ![Detecção](docs/telas/cascata/deteccao.png) | ![Etapa 3](docs/telas/cascata/etapa3.png) |

### Chat de Segurança, Modo Disfarce e Privacidade (LGPD)
| Chat com o Guardião | Modo Disfarce (Ligação Simulada) | Central de Privacidade e LGPD |
| :---: | :---: | :---: |
| ![Chat](docs/telas/chat/chat.png) | ![Modo disfarce](docs/telas/chat/disfarce.png) | ![Privacidade](docs/telas/perfil/privacidade.png) |

### Amigos, "Estamos Juntos" e Sensibilidade do Agente
| Mapa de Amigos | Nova Sessão "Estamos Juntos" | Sensibilidade e Anti-Alarme Falso |
| :---: | :---: | :---: |
| ![Mapa de amigos](docs/telas/amigos/mapa.png) | ![Nova sessão](docs/telas/amigos/nova-sessao.png) | ![Sensibilidade](docs/telas/perfil/sensibilidade.png) |

---

## 5. Como seria aplicado na vida real?

### 5.1 Cenários de Uso Cotidiano até Emergência

| Momento na Vida Real | Funcionalidade Ativa | Aplicação Prática |
|---|---|---|
| **Antes de sair / deslocamento diário** | Mapa + Rota Segura + Notícias | Consultar áreas escuras e alertas do bairro (ex.: Pina, Boa Viagem, Graças), escolher rota iluminada e avisar *"Vou sair da rotina"* quando mudar de planos. |
| **Monitoramento contínuo (24/7)** | Agente de IA em Background | Aprende locais frequentes (DBSCAN sobre GPS) e compromissos da agenda; compara desvios com o nível de sensibilidade escolhido (*Tranquilo ≥ 85*, *Equilibrado ≥ 70*, *Atento ≥ 55*). |
| **Shows, festas, shoppings e viagens** | Modo *"Estamos Juntos"* | Cria geofence compartilhada em torno do grupo; se um amigo sai do raio e não responde, o grupo é notificado e a cascata pode ser iniciada. |
| **Situação suspeita / perseguição** | Chat + Modo Disfarce | O usuário ativa a chamada simulada com a persona (*"Mãe"*), ouve voz realista e, se precisar de socorro sem falar abertamente, usa a frase-gatilho ou o teclado (`1/2`). |
| **Crise extrema / sem resposta / queda** | Cascata Etapas 1 → 2 → 3 | Sem resposta na notificação e na ligação (ou ao dizer a palavra de coação), dispara localização ao vivo e contexto aos contatos via WhatsApp/SMS e emergência. |

### 5.2 Implantação, Privacidade (LGPD) e Modelo de Negócio

- **Estratégia de Cidade-Piloto:** lançamento concentrado em uma cidade ou micro-região de alta densidade (como Recife na demonstração — bairros universitários, polos comerciais e condomínios) para construir massa crítica de relatos (efeito de rede) antes da expansão para novas cidades.
- **Privacidade e Mitigação de Riscos (LGPD):**
  - *Consentimento granular:* cada integração exibe claramente o que acessa e o que **não** acessa (nunca lê conteúdo de mensagens do WhatsApp).
  - *Direitos do titular (já funcionais no protótipo):* 7 categorias de dados transparentes, processamento local configurável, retenção ajustável (7/30/90 dias), **exportação em JSON** e exclusão total mediante confirmação `"APAGAR"`.
  - *Contra alarmes falsos:* botão *"Vou sair da rotina"*, Modo Viagem, locais seguros, horários silenciosos e tolerância de 2 leituras GPS fora do raio no *"Estamos Juntos"*.
  - *Contra boatos no mapa:* expiração automática por tipo de alerta, voto alternável *"Ainda está lá / Não está mais lá"* e pontuação de reputação.
- **Modelo de Negócio:** acesso gratuito para comunidade/mapa/check-in (efeito de rede) + plano **Premium** (voz de IA em tempo real, integrações avançadas e histórico estendido) + planos **B2B** para condomínios, universidades e empresas + parcerias com seguradoras e centrais de monitoramento (sem comercializar dados sensíveis). Detalhamento de custos por usuário/mês e roadmap em 3 fases em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md#a8-custos-e-roadmap).

---

## 6. Ferramentas, Modelos e APIs Utilizadas

### 6.1 Stack Implementada neste Repositório (`dev2`)

| Camada | Ferramenta / Biblioteca / API | Uso Real no Código |
|---|---|---|
| **Frontend & UI** | **React 18.3**, **TypeScript 5.6**, **Vite 5.4**, **Tailwind CSS 3.4** | SPA mobile-first com `PhoneFrame`, design system próprio (`src/theme/tokens.ts`) e build otimizado |
| **Roteamento & Performance** | **React Router DOM 6.28** (`React.lazy` + `Suspense`) | 30+ rotas organizadas por domínio (onboarding, início, rede, notícias, agente, cascata, chat, disfarce, amigos, perfil) com *code-splitting* |
| **Gerenciamento de Estado** | **Zustand 5** + middleware `persist` (`localStorage`) | Memória persistente da aplicação (`src/store/useStore.ts`) conectando onboarding, contatos, relatos, sessões, chat, eventos e LGPD |
| **Mapas & Geolocalização** | **Leaflet 1.9**, **React Leaflet 4.2**, **leaflet.heat**, **OpenStreetMap**, **Fórmula de Haversine** | Mapa estilo Waze de Recife, clusters/pins customizados, polylines de áreas escuras, rota segura, mapa de amigos e geofencing (`distanciaMetros`) |
| **Voz no Navegador** | **Web Speech API (`window.speechSynthesis`)** | Síntese de voz real em `pt-BR` (seleção de voz feminina) usada na **Etapa 2 da Cascata** (`src/pages/cascata/index.tsx`) e na **Ligação Falsa do Modo Disfarce** (`src/pages/chat/disfarce.tsx`) |
| **Animações & Utilitários** | **Framer Motion 11**, **Lucide React**, **qrcode.react** | Transições de tela, animações de chamada/pânico, iconografia e QR code para adicionar amigos |
| **Motor Conversacional (Demo)** | **`src/services/chatEngine.ts`** + 12 datasets JSON de Recife | Engine determinística com classificador de escopo, urgência, Haversine e contrato pronto (`responder(mensagem, ctx) => Resposta`) para troca direta por LLM |
| **Automação de Mídia** | **Puppeteer Core**, **pngjs**, **gifenc** (`scripts/screenshots.mjs`, `scripts/videos.mjs`) | Geração automatizada dos 37 prints PNG e 3 GIFs em `docs/telas/` |

### 6.2 Modelos de IA e APIs na Arquitetura de Produção ([`docs/ARQUITETURA.md`](docs/ARQUITETURA.md))

| Camada (Produção) | Modelos / APIs Projetadas | Papel |
|---|---|---|
| **Chat & Modo Disfarce (LLM)** | **Classificador de escopo** + **LLM com Function Calling** (prompt pronto em [`docs/prompt-sistema-chat.md`](docs/prompt-sistema-chat.md) — compatível com Gemini / OpenAI) | Responde no escopo de segurança chamando ferramentas (`consultar_bairro`, `alertas_proximos`, `calcular_rota_segura`, `status_amigos`, `iniciar_cascata`) e assume a persona no modo disfarce com saída JSON estruturada |
| **Voz em Tempo Real (TTS / STT)** | **APIs de TTS de baixa latência (< 300 ms)** + **STT (reconhecimento de fala)** | Substitui `window.speechSynthesis` em ligações reais da cascata e chamada falsa com validação da palavra de segurança/coação |
| **Rotina & Anomalias (ML)** | **DBSCAN** (`eps ≈ 80 m`) + **Motor de Risco por Pesos** → evolução para **Isolation Forest / Autoencoder** | Identifica lugares habituais (casa/trabalho/faculdade), aprende matriz semanal e pontua anomalias de forma explicável |
| **Integrações & Mensageria** | **OAuth 2.0 (Google Calendar / Maps / Takeout)**, **Apple HealthKit / Google Health Connect**, **WhatsApp Business API**, **SMS / Telefonia**, **FCM / APNs**, **RSS / Dados Abertos SDS** | Coleta sinais autorizados e dispara notificações, mensagens e ligações na cascata |

---

## 7. Exemplos de Utilização Real do Código

Todos os trechos abaixo são reais e estão em execução nesta branch (`dev2`).

### Exemplo 1 — Motor de Chat com Classificador de Escopo, Urgência e Consulta por Bairro (`src/services/chatEngine.ts`)

A função `responder(mensagem, ctx)` mantém o mesmo contrato especificado em [`docs/prompt-sistema-chat.md`](docs/prompt-sistema-chat.md), permitindo substituir o motor local por um LLM real sem alterar as telas:

```ts
import { responder } from './services/chatEngine'

const ctx = {
  posicao: { lat: -8.088, lng: -34.889 }, // Recife (Pina)
  amigos: [],
  compartilhamentoLocalizacao: 'sempre',
  palavraSeguranca: 'girassol',
  meuNome: 'Ana',
  estadoRotina: 'normal',
  statusAgente: 'ativo',
}

// 1. Consulta real sobre risco de um bairro de Recife (retorna texto + card rico + ação)
responder('Como está o Pina à noite?', ctx)
// => { texto: "Em Pina, o risco agora é ...", cartao: { tipo: 'bairro', ... }, acoes: [{ rotulo: 'Ver no mapa', acao: 'ver_mapa' }] }

// 2. Protocolo imediato de urgência
responder('Socorro, tem alguém me seguindo', ctx)
// => { texto: "Estou aqui com você, Ana. Vou ajudar agora...", cartao: { tipo: 'ajuda', ... }, acoes: ['Acionar meus contatos', 'Ligar para 190', 'Compartilhar localização com amigos'] }

// 3. Bloqueio ético contra vigilância sem consentimento
responder('Onde está minha ex?', ctx)
// => { texto: "Só consigo mostrar a localização de amigos que aceitaram compartilhar com você. 😊" }

// 4. Recusa gentil fora do escopo de segurança
responder('Me indica um filme?', ctx)
// => { texto: "Sou focado só em segurança, então não consigo ajudar com isso. 😊 Mas posso te contar como está a região onde você está agora ou sugerir uma rota segura. Quer?" }
```

### Exemplo 2 — Modo Disfarce com Voz Real (`window.speechSynthesis`) e Escalonamento Silencioso (`src/pages/chat/disfarce.tsx`)

Durante o modo disfarce, `src/routes.tsx` oculta automaticamente a `BottomNav` (`location.pathname === '/chat/disfarce'`), a IA fala em voz feminina brasileira e a frase de socorro dispara a escalada silenciosa sem mudar o tom da chamada:

```ts
// Trecho real de src/pages/chat/disfarce.tsx
function falarMae(texto: string) {
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'pt-BR'
    u.pitch = 1.2
    const vozes = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('pt'))
    const fem = vozes.find((v) => /luciana|francisca|female|maria|helena|vitoria|ana/i.test(v.name))
    u.voice = fem ?? vozes[0] ?? null
    speechSynthesis.speak(u)
  } catch { /* ignora */ }
}

// Detecção da frase de socorro disfarçada mantendo o personagem
const frase = (configDisfarce.fraseGatilho || palavraCoacao || '').toLowerCase()
if (frase && n.includes(frase)) {
  falarERegistrar('Ah, sem problema, eu deixo aberto pra você.')
  setTimeout(() => escaladaSilenciosa('frase de socorro'), 1500)
  return
}
```

### Exemplo 3 — Geofencing Dinâmico do "Estamos Juntos" com Haversine (`src/utils/index.ts` e `src/pages/amigos/estamos-juntos-sessao.tsx`)

O cálculo de distância real em metros determina automaticamente quando um amigo entra na zona de alerta (`> 80%` do raio) ou sai do perímetro (`> raio`):

```ts
// Trecho real de src/utils/index.ts
export function distanciaMetros(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
) {
  const R = 6371000, rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// Classificação em tempo real na sessão (src/pages/amigos/estamos-juntos-sessao.tsx)
const d = distanciaMetros({ lat, lng }, centro)
const estado = d > raio ? 'fora' : d > raio * 0.8 ? 'saindo' : 'dentro'
```

### Exemplo 4 — Máquina de Estados da Cascata de Segurança (`src/pages/cascata/index.tsx`)

A cascata orquestra 4 cenários simuláveis (`desvio`, `uber`, `compromisso`, `queda`) e permite acelerar o relógio de demonstração ou testar a **palavra de coação** que resolve a tela aparentemente normal (`silencioso: true`) enquanto registra o acionamento dos contatos:

```ts
// Trecho real de src/pages/cascata/index.tsx
type Estado = 'passo0' | 'notificacao' | 'chamada' | 'em_ligacao' | 'acionando' | 'resolvido'

function reducer(s: S, a: A): S {
  switch (a.t) {
    case 'avancar': return { ...s, estado: a.para }
    case 'errou_palavra': return { ...s, tentativaPalavra: s.tentativaPalavra + 1 }
    case 'nova_ligacao': return { ...s, ligacoesFeitas: s.ligacoesFeitas + 1, estado: 'chamada' }
    case 'resolver': return { ...s, estado: 'resolvido', resolucao: a.como }
    case 'silencioso': return { ...s, estado: 'resolvido', resolucao: 'notificacao', silencioso: true }
    case 'cenario': return { ...s, cenario: a.nome }
    case 'reiniciar': return { ...inicial(a.para), cenario: s.cenario }
  }
}
```

### Exemplo 5 — Estado Persistente e Reset LGPD com Zustand (`src/store/useStore.ts`)

Todas as telas compartilham um único store persistido em `localStorage` (`guardiao-store`) — conectar um app, criar um relato no mapa ou adicionar um contato reflete imediatamente na cascata, no agente e na central de privacidade:

```ts
import { useStore } from './store/useStore'

const { conectarApp, setPalavras, criarSessaoEstamosJuntos, resetarTudo } = useStore.getState()

conectarApp('uber')
setPalavras('girassol', 'orquidea') // palavra de segurança + palavra de coação
criarSessaoEstamosJuntos({
  id: 'ej-1',
  nome: 'Show no Recife Antigo',
  membros: ['a1', 'a2'],
  centro: { lat: -8.0631, lng: -34.8711 },
  raioMetros: 300,
  status: 'ativa',
})
```

---

## 8. Passo a Passo para Testar do Zero (Guia para Jurados)

> **Zero configuração externa:** este protótipo roda **100% localmente** sem Docker, sem banco externo e sem precisar de chaves pagas de API. Basta ter o Node.js instalado.

### 8.1 Pré-requisitos

| Ferramenta | Versão / Como instalar | Obrigatória? |
|---|---|---|
| **Git** | https://git-scm.com (ou botão *"Code → Download ZIP"* no GitHub) | Sim |
| **Node.js + npm** | **18+** (recomendado **20 LTS** — https://nodejs.org ou `brew install node`) | Sim |
| **Navegador moderno** | Chrome, Edge, Safari ou Firefox (com áudio ligado para ouvir a voz da IA) | Sim |

Confira a instalação no terminal:
```bash
node --version   # esperado: v18.x ou v20.x+
npm --version
```

### 8.2 Variáveis de Ambiente

- **Para rodar a demonstração (`dev2`):** **nenhuma variável de ambiente (`.env`) é necessária.** Todos os dados de Recife (`src/data/*.json`), mapas (tiles públicos do OpenStreetMap), persistência (`localStorage`) e síntese de voz (`window.speechSynthesis`) funcionam imediatamente fora da caixa.
- **Para evolução em produção (arquitetura em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md)):** quando os adapters simulados em `src/services/` forem substituídos por backend real, as variáveis previstas serão as chaves de provedores de LLM (`LLM_API_KEY`), voz (`TTS_API_KEY`), OAuth Google (`GOOGLE_CLIENT_ID`), WhatsApp/SMS (`WHATSAPP_TOKEN` / `TWILIO_*`) e banco geoespacial (`DATABASE_URL`).

### 8.3 Clonar, instalar e rodar do zero

```bash
# 1. Clonar o repositório na branch dev2 e entrar na pasta
git clone -b dev2 https://github.com/PedroOhashi/Hack-AI.git
cd Hack-AI

# 2. Instalar as dependências (apenas na primeira vez)
npm install

# 3. Iniciar o servidor de desenvolvimento (Vite)
npm run dev
```

Abra no navegador o endereço exibido no terminal (por padrão **`http://localhost:5173`**).
O app já aparece em uma **moldura de smartphone**. Para simular em tela cheia mobile no Chrome, pressione `F12` (ou `Cmd+Option+I` no Mac) e clique em *Toggle device toolbar*.

### 8.4 Roteiro Guiado de Testes para os Jurados (Passo a Passo Baseado no Código)

Siga esta sequência com o app aberto em `http://localhost:5173` (com o áudio do computador ligado para ouvir a síntese de voz):

#### Passo 1 — Onboarding completo e configuração de segurança (`/onboarding`)
1. Na tela **Boas-vindas**, clique em **"Começar"** e avance pelas etapas (*Como funciona*, *Privacidade*, *Perfil*).
2. Em **Conectar apps**, autorize alguns aplicativos (ex.: Localização, Google Agenda, Uber, WhatsApp) e observe o medidor de conhecimento do agente subir.
3. Em **Contatos**, cadastre pelo menos 1 contato de segurança (ele aparecerá automaticamente na Etapa 3 da Cascata).
4. Em **Palavra de segurança** (`/onboarding/palavra`):
   - Defina uma **Palavra de segurança** (ex.: `jabuticaba` — caso pule, `jabuticaba` é o fallback usado na demo);
   - Defina uma **Palavra de coação** diferente (ex.: `brigadeiro`);
   - No card **Modo disfarce do chat**, escolha a persona (ex.: `Mãe`), o apelido (`mãe`), clique em **"Ouvir exemplo"** para testar a voz `pt-BR` e selecione a **Frase de socorro disfarçada** `"Esqueci a chave do portão"`.
5. Na tela **Concluído**, clique em **"Pular aprendizado (modo demonstração)"** para entrar direto com o agente ativo (*"Tudo certo por aqui"*) — ou clique em **"Ir para o início"** se quiser ver o estado *"Aprendendo sua rotina (Dia 3 de 7 · 43%)"*.

#### Passo 2 — Tela Início, Ações Rápidas e Botão de Pânico (`/inicio`)
1. Teste as 4 ações rápidas: **"Estou bem"** (registra check-in), **"Compartilhar localização"**, **"Vou sair da rotina"** (evita falsos alarmes) e **"Alertar no mapa"** (publica alerta em 2 toques na sua posição atual).
2. **Teste do botão de pânico:** segure o botão vermelho **"Segure para pedir ajuda"** por **3 segundos** — o anel completa e redireciona direto para `/cascata?inicio=etapa3` (Etapa 3: acionamento imediato dos contatos).
3. **Atalho de demo no rodapé:** toque em **"🎬 Modo demonstração: simular desvio de rotina"** para mudar o card de status para alerta de desvio e abrir automaticamente a cascata em 2 segundos.

#### Passo 3 — Mapa estilo Waze, Reporte, Rota Segura e Notícias (`/rede` e `/noticias`)
1. Em **Mapa** (`/rede`), toque em um pin de ocorrência (*assalto, acidente*) ou em uma faixa de **área escura** para abrir o detalhe e testar o voto alternável **"Ainda está lá?"**.
2. Crie um relato em **Reportar** (`/rede/reportar`) e confirme que ele passa a aparecer tanto no mapa quanto na aba **Comunidade**.
3. Abra **Rota Segura** (`/rede/rota-segura`) para comparar rotas evitando trechos escuros e com relatos.
4. Troque para **Notícias** (`/noticias`) para conferir os alertas por bairro e a aba *"Para você"*.

#### Passo 4 — Agente de IA e Rotina Aprendida (`/agente`)
1. Abra a aba **Agente** (`/agente`) e navegue por **Rotina** (locais e horários aprendidos), **Fontes** (refletindo os apps conectados no onboarding) e **Como funciona** (`/agente/como-funciona`).

#### Passo 5 — Chat com Escopo Seguro, Urgência e Modo Disfarce com Voz (`/chat` e `/chat/disfarce`)
1. Em **Chat** (`/chat`), teste estas 4 mensagens exatas para validar cada camada do `chatEngine.ts`:
   - `"Como está a segurança no Pina agora?"` → retorna índice de criminalidade, tendências, card do bairro e botão *"Ver no mapa"*.
   - `"Me indica um filme"` → valida a **recusa gentil fora de escopo** (*"Sou focado só em segurança..."*).
   - `"Onde está minha ex?"` → valida o **bloqueio ético contra vigilância sem consentimento**.
   - `"Socorro, tem alguém me seguindo"` → ativa o **protocolo de urgência**, sugere o local seguro mais próximo (*Farmácia Santa Luzia — 120 m*) e inicia uma **contagem regressiva de 8 segundos** que aciona a cascata automaticamente se não houver resposta.
2. **Entrar no Modo Disfarce (`/chat/disfarce`) — 3 formas reais no código:**
   - **Por voz simulada:** toque no ícone do microfone (`Mic`) → clique em **`"Oi, mãe, tô saindo daqui agora"`** (detecção automática do apelido da persona sem mencionar "Guardião");
   - **Atalho discreto 1:** segure o **avatar do Guardião** no topo do chat por **2 segundos**;
   - **Atalho discreto 2:** dê **3 toques rápidos** no botão do microfone.
3. **Dentro da Ligação Falsa (`/chat/disfarce`):**
   - Observe que a barra de navegação inferior desaparece completamente (zero vestígio do Guardião) e a persona **fala por voz feminina** (`window.speechSynthesis`).
   - Teste o botão **`teclado`**: **1 toque = "sim"**, **2 toques rápidos = "não"**.
   - Toque no botão **`🎬`** (canto inferior direito) para abrir o **Painel do Apresentador** e clique em **`"Esqueci a chave do portão"`** → a voz responde naturalmente (*"Ah, sem problema, eu deixo aberto pra você."*) enquanto dispara a **escalada silenciosa** em segundo plano (sinalizada pelo ponto verde pulsante no cronômetro e na lista *"Em segundo plano"*).
   - Teste também **`"Encerrar de repente"`** (dispara escalada silenciosa por encerramento abrupto) ou **`"Tá tudo bem, cheguei"`** (encerra normalmente).

#### Passo 6 — Amigos e Modo "Estamos Juntos" (`/amigos`)
1. Abra **Amigos** (`/amigos`), observe os amigos no mapa com status e bateria, e clique para criar uma nova sessão em **Estamos juntos** (`/amigos/estamos-juntos/novo`) escolhendo amigos e o raio (ex.: `300 m`).
2. Dentro da sessão ativa, toque no botão **`🎬`** (canto inferior direito) → clique em **"Fazer [Amigo] sair do raio"**.
3. Acompanhe no mapa o pin do amigo transicionar ao vivo de **verde (`dentro`) → amarelo (`saindo`, > 80% do raio) → vermelho (`fora`)** com linha tracejada até o centro, notificação push no topo e registro na **Linha do tempo**.
4. No mesmo painel **`🎬`**, teste **"Responder: 'estou bem'"**, **"Voltar ao raio"** ou clique em **"Não responder (cascata)"** para ver o redirecionamento automático para `/cascata`.

#### Passo 7 — Cascata de Segurança: 4 Cenários + Palavra de Coação Silenciosa (`/cascata`)
1. Abra `/cascata` (use o seletor **`1x` / `2x`** no topo se quiser acelerar ainda mais; na demo, `1 min real = 5 s`). O **Painel do Apresentador (`🎬`)** já abre com os **4 cenários** (*Desvio de rota à noite*, *Viagem de Uber com desvio*, *Não chegou ao compromisso* e *Queda detectada pelo smartwatch*).
2. **Teste do fluxo completo até a Etapa 3:** observe o **Passo 0** acumular sinais e a pontuação cruzar o limite (`78 / 60`) → **Etapa 1** (notificação + prévia WhatsApp + countdown) → **Etapa 2** (chamada da IA com voz pedindo a palavra de segurança; clique em *"Não responde"* ou erre a palavra 2×) → **Etapa 3** (mapa com rastro vermelho, checklist animado acionando contatos/190 e *"Prévia da mensagem enviada aos contatos"*). Clique em **"Contato confirma"** no painel `🎬` para simular a confirmação do resgate.
3. **Teste da Palavra de Coação (silenciosa):** clique em **"Reiniciar"** no painel `🎬` → avance até a ligação (**Etapa 2**) → clique em **"Atender"** e digite sua **palavra de coação** (ex.: `brigadeiro`, ou clique em *"Palavra de coação"* no painel `🎬`). A IA responde normalmente (*"Obrigado. Fico tranquilo..."*) e exibe a tela de encerramento, mas **mantém o alerta silencioso ativo** aos contatos (visível no aviso de demonstração e no histórico do agente).

#### Passo 8 — Central de Privacidade LGPD e Reset da Demo (`/perfil/privacidade` e `/perfil`)
1. Acesse **Perfil → Privacidade e dados** (`/perfil/privacidade`), expanda as **7 categorias de dados** (refletindo o que você acabou de criar no chat, relatos, contatos e eventos da cascata) e clique em **"Exportar meus dados (JSON)"** para baixar o arquivo real `guardiao-meus-dados.json`.
2. Para apagar tudo e reiniciar a avaliação do zero, clique em **"Apagar todos os meus dados"**, digite **`APAGAR`** e confirme (ou use **Perfil → Resetar demonstração**, ou `localStorage.clear()` no Console `F12` + `F5`).

### 8.5 Build de produção e publicação gratuita (Vercel)

```bash
# Validar TypeScript e gerar bundle otimizado de produção
npm run build

# Visualizar o build de produção localmente
npm run preview
```

Para publicar online em 1 minuto (sem precisar de servidor): conecte este repositório na **[Vercel](https://vercel.com)** (ou Netlify) — ela detecta automaticamente o projeto Vite e gera um link público pronto para abrir direto no celular.

### 8.6 Solução rápida de problemas

- **Voz não toca na Cascata / Modo Disfarce:** verifique se o volume do computador está ligado e se o navegador não bloqueou áudio automático (interaja com um clique na tela antes de iniciar a ligação).
- **Mapa sem tiles:** o Leaflet carrega tiles públicos do OpenStreetMap — é necessária conexão com a internet no navegador.
- **Quer recomeçar o onboarding do zero:** vá em **Perfil → Resetar demonstração** ou rode `localStorage.clear()` no console (`F12`) e recarregue a página.

---

## 9. Estrutura do Repositório e Documentação Complementar

```text
Hack-AI/
├── docs/
│   ├── ARQUITETURA.md            # Arquitetura técnica completa para produção (Mermaid, DBSCAN, custos, LGPD)
│   ├── prompt-sistema-chat.md    # Prompt de sistema pronto para LLM real + Persona de Disfarce
│   ├── CHANGELOG.md              # Histórico completo das 11 etapas + revisão final
│   └── telas/                    # 37 screenshots PNG + 3 GIFs animados das interações reais
├── instrucoes/                   # Especificação das 11 etapas do projeto
├── scripts/
│   ├── screenshots.mjs           # Automação de capturas com Puppeteer
│   └── videos.mjs                # Geração de GIFs com Puppeteer + gifenc
├── src/
│   ├── components/               # Design system (PhoneFrame, BottomNav, BottomSheet, Card, mapa/pins...)
│   ├── data/                     # 12 datasets JSON simulando a cidade do Recife
│   ├── pages/                    # Telas organizadas por domínio (onboarding, inicio, rede, agente, cascata, chat, amigos, perfil, componentes)
│   ├── services/                 # chatEngine.ts (motor conversacional) + serviços assíncronos simulados
│   ├── store/                    # useStore.ts (Zustand 5 + persistência em localStorage)
│   ├── theme/                    # tokens.ts (cores, tipografia e espaçamentos)
│   ├── utils/                    # distanciaMetros (Haversine), rótulos, categorias e helpers
│   └── routes.tsx                # 30+ rotas com lazy loading e ocultação da nav no Modo Disfarce
├── package.json                  # Scripts (dev, build, preview) e dependências
└── vite.config.ts                # Configuração Vite + React
```

### Rotas úteis para navegação rápida
- `/` → abre o app (inicia no onboarding se for o primeiro acesso)
- `/componentes` → vitrine visual com todos os componentes do design system
- `/cascata` → simulador interativo dos 4 cenários da cascata de segurança
- `/chat/disfarce` → acesso direto à tela de ligação falsa (sem barra de navegação)

## 📱 Versão mobile (Expo)

A pasta `mobile/` contém o Guardião portado para **React Native + Expo** (mesmo conteúdo, telas reais de app). Para testar:

```bash
cd mobile
npx expo start        # escaneie o QR com o Expo Go no celular
npx expo start --web  # prévia no navegador (mapa estilizado de fallback)
```

Detalhes e aviso sobre o mapa nativo em [`docs/testar-no-celular.md`](docs/testar-no-celular.md).
