# Hack-AI — Segurança Comunitária e Proteção Pessoal com IA

> **"Quando pedir ajuda é difícil ou perigoso demais, o app pede por você."**

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![NestJS](https://img.shields.io/badge/Backend-NestJS%2011-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com)
[![Expo](https://img.shields.io/badge/Mobile-React%20Native%20%2B%20Expo-000020?logo=expo&logoColor=white)](https://expo.dev)
[![PostgreSQL](https://img.shields.io/badge/DB-PostgreSQL%20%2B%20PostGIS-4169E1?logo=postgresql&logoColor=white)](https://postgis.net)
[![LGPD](https://img.shields.io/badge/Privacidade-LGPD%20by%20Design-065A82)](#43-privacidade-lgpd-e-mitigação-de-riscos)

---

## Sumário

1. [O que é o projeto?](#1-o-que-é-o-projeto)
2. [Qual o impacto?](#2-qual-o-impacto)
3. [O que tem de inovador?](#3-o-que-tem-de-inovador)
4. [Como seria aplicado na vida real?](#4-como-seria-aplicado-na-vida-real)
5. [Ferramentas, Modelos e APIs Utilizadas](#5-ferramentas-modelos-e-apis-utilizadas)
6. [Arquitetura e Estrutura do Monorepo](#6-arquitetura-e-estrutura-do-monorepo)
7. [Exemplos de Utilização Real do Código](#7-exemplos-de-utilização-real-do-código)
8. [Passo a Passo para Testar (Do Zero — Guia para Jurados)](#8-passo-a-passo-para-testar-do-zero--guia-para-jurados)
9. [Referência Completa de Endpoints da API](#9-referência-completa-de-endpoints-da-api)
10. [Comandos do Dia a Dia e Testes](#10-comandos-do-dia-a-dia-e-testes)

---

## 1. O que é o projeto?

O **Hack-AI** é uma plataforma mobile + backend de **segurança comunitária e proteção pessoal proativa com Inteligência Artificial**, construída sob o princípio de **discrição total**.

Todos os dias, milhões de pessoas ficam vulneráveis a pequenos crimes (furtos, assaltos em trajetos cotidianos) e a situações graves (violência doméstica, sequestro, perseguição, desaparecimento de crianças/idosos ou acidentes em que a vítima fica inconsciente). O problema central é triplo:

1. **Falta de previsibilidade:** informações sobre *onde, como e quando* crimes ocorrem ficam dispersas em grupos e boatos, sem georreferenciamento útil para desviar do risco.
2. **Desconexão de quem está perto:** amigos, familiares e vizinhos não recebem alertas confiáveis em tempo hábil para ajudar ou evitar a área.
3. **Dependência de ação manual na crise:** aplicativos de pânico tradicionais exigem que a vítima aperte um botão ou faça uma ligação — algo impossível ou perigoso quando o agressor está ao lado observando o celular.

Nossa solução resolve essas três lacunas em um único produto que combina **dois modos integrados**:

- **Modo Security Analyst (Proteção Pessoal Proativa e Discreta):** funciona disfarçado de aplicativo de mensagens comum. Configurada com consentimento explícito, a IA aprende a rotina do usuário em segundo plano, avalia sinais em uma escala única (`RiskLevel` 0 a 3), oferece apoio via **Chat Disfarçado com Personas** (simulando um amigo ou familiar real, inclusive por áudio/ligação) e dispara uma **Escada de Verificação** em 3 níveis (notificação discreta → áudio/ligação da IA → alerta ao círculo de confiança e autoridades) caso a pessoa não responda ou utilize seu **PIN de coação** / **palavra-gatilho**.
- **Modo Community (Prevenção Coletiva e Grupo):** reúne mapa inteligente de risco alimentado por IA e relatos confirmados pela comunidade, aba de notícias locais curadas por IA e autores verificados, tracker consentido entre amigos e o **Modo "Estamos Juntos"** (geofencing em grupo que alerta todos caso alguém saia do raio combinado).

---

## 2. Qual o impacto?

O Hack-AI gera impacto direto em três frentes complementares — **individual, familiar e comunitária**:

- **Redução do tempo até o pedido de socorro:** elimina o bloqueio crítico de vítimas que não conseguem pedir ajuda abertamente (violência doméstica, coação, sequestro ou inconsciência), automatizando a detecção e o acionamento do círculo de proteção.
- **Prevenção de pequenos crimes e violência urbana cotidiana:** transforma relatos dispersos em inteligência geolocalizada (*onde e em quais horários há maior risco*), permitindo rotas mais seguras antes mesmo de sair de casa, pegar ônibus ou pedir carro por aplicativo.
- **Proteção coletiva em minutos:** em casos autorizados (*opt-in*), como desaparecimento de crianças ou idosos, conecta quem está geograficamente próximo para multiplicar a capacidade de resposta local.
- **Tranquilidade mensurável para famílias e grupos:** substitui a ansiedade de ligações constantes por check-ins simples (*"Cheguei bem"*), acompanhamento consentido e proteção em grupo em eventos e viagens (*Modo "Estamos Juntos"*).

### Quem é diretamente beneficiado

| Camada | Público Beneficiado | Principal Dor | Valor Entregue |
|---|---|---|---|
| **Principal** | Mulheres em deslocamento noturno ou risco de violência doméstica | Impossibilidade de pedir socorro com o agressor próximo | Chat disfarçado, PIN de coação silencioso, personas com áudio/ligação simulada e alerta automático |
| **Principal** | Moradores e trabalhadores urbanos (estudantes, motoristas de app, entregadores) | Exposição diária a furtos, assaltos e trajetos desconhecidos | Mapa dinâmico de risco, rotas mais seguras e monitoramento preventivo em background |
| **Principal** | Pais e responsáveis por crianças, adolescentes e idosos | Medo de desaparecimento, atrasos inesperados ou emergências | Círculo de proteção consentido, modo *"Estamos Juntos"* e alerta comunitário *opt-in* |
| **Secundário** | Amigos, familiares, condomínios, associações de bairro e comércios | Falta de informação confiável sobre a segurança de quem amam e da região | Tracker consentido, check-in *"Cheguei bem"* e feed hiperlocal validado |
| **Ecossistema** | Jornalistas locais, guardas municipais, ONGs e seguradoras | Dificuldade de disseminar alertas verificados e receber contexto estruturado | Canal verificado de notícias locais e painel de incidentes (roadmap) |

---

## 3. O que tem de inovador?

Diferente de botões de pânico reativos ou aplicativos meramente informativos, o Hack-AI introduz **cinco inovações de produto e engenharia**:

1. **Proteção que age sem a vítima precisar pedir:** combina monitoramento de rotina com a **Escala Única de Risco (`RiskLevel` 0–3)** cuja regra de segurança garante que o nível **só sobe automaticamente** e só pode ser encerrado com o **PIN normal**.
2. **Discrição criptográfica e comportamental (Anti-coação real):** o **PIN de coação** é validado em paralelo com o **PIN normal** contra ambos os hashes `bcrypt` para manter resposta (`{ "ok": true }`) e tempo de execução indistinguíveis, registrando silenciosamente o evento `DURESS_PIN_USED` sem qualquer indício visual na tela.
3. **Arquitetura de IA de Chamada Dupla + Personas Simuladas:** no chat disfarçado e nas ligações simuladas, a IA interpreta uma **Persona** personalizada (nome, relação, estilo de fala e voz) sem nunca sair do personagem, enquanto uma segunda chamada paralela gera análise estruturada em JSON e uma camada determinística detecta **palavras-gatilho** normalizadas sem depender exclusivamente do LLM.
4. **Escada de Verificação Gradual (menos falsos alarmes):** em vez de acionar emergências a qualquer ruído, o sistema escalona de forma inteligente: *Notificação discreta → Áudio da persona → Ligação simulada com IA → Alerta à rede de apoio e contatos de emergência*.
5. **União inédita de Prevenção + Comunidade + Grupo + Crise:** integra no mesmo aplicativo o mapa inteligente, notícias curadas, geofencing em grupo (*Modo "Estamos Juntos"*) e resposta autônoma em emergência com **LGPD por padrão**.

### Comparativo com soluções atuais

| Capacidade / Diferencial | Apps de Emergência Comuns | Apps de Notícias / Crime | Hack-AI |
|---|---|---|---|
| Age sem a vítima precisar apertar botão | Não | Não | **Sim (IA proativa)** |
| PIN de coação e interface disfarçada indistinguíveis | Não | Não | **Sim (discrição nativa)** |
| Escalonamento gradual em 3 níveis (evita falsos alarmes) | Não | Não | **Sim** |
| Chat de apoio e áudio/ligação simulada por IA (Personas) | Não | Não | **Sim** |
| Modo *"Estamos Juntos"* (geofencing de grupo) | Não | Não | **Sim** |
| Mapa colaborativo de risco + notícias locais verificadas | Pouca | Parcial | **Sim (IA + comunidade)** |
| Privacidade nativa e exclusão atômica total (LGPD) | Variável | Variável | **Nativo** |

---

## 4. Como seria aplicado na vida real?

### 4.1 Cenários Práticos de Uso (do dia a dia à crise extrema)

| Momento na Vida Real | Modo Ativo | Como Funciona na Prática |
|---|---|---|
| **Antes de sair / rotina diária** | Community + Check-in | O usuário consulta o mapa de risco antes de pegar ônibus ou pedir Uber, escolhe uma rota mais segura e envia *"Cheguei bem"* em um toque ao retornar. |
| **Deslocamento diário (24/7)** | Security Analyst (IA) | Rodando em background com baixo consumo, a IA aprende trajetos e horários habituais e detecta desvios anômalos ou paradas prolongadas em áreas críticas. |
| **Shows, festas, shoppings e viagens** | Modo *"Estamos Juntos"* | Um grupo de amigos ou família ativa um raio compartilhado de proximidade; se alguém se afastar inesperadamente do perímetro, todos recebem alerta imediato. |
| **Sensação de perseguição / desconforto** | Chat / Presença Simulada | O usuário abre conversa com sua Persona (*"Mãe"* ou *"Amiga"*), recebe áudios ou ligação simulada realista (*"já tô te esperando na esquina"*) e, se digitar uma palavra-gatilho, dispara socorro silencioso. |
| **Crise extrema / coação / inconsciência** | Escalonamento Nível 1–3 | Sem resposta na escada de verificação — ou ao digitar o PIN de coação sob ameaça — o sistema envia localização e contexto ao círculo de confiança, SMS aos contatos de emergência e (futuro) painel de autoridades. |

### 4.2 Estratégia de Implantação Real (Go-to-Market, Escopo e Negócio)

- **Lançamento em Cidade/Bairro Piloto:** em vez de diluir os dados tentando cobrir o país inteiro no Dia 1, a implantação começa em micro-regiões de alta densidade (bairros universitários, polos comerciais ou redes de condomínios), criando massa crítica e efeito de rede local antes de escalar bairro a bairro.
- **Retenção Saudável (sem alarmismo):** frequência de uso baseada em utilidade prática diária (rotas seguras, check-in *"Cheguei bem"*, resumo semanal sem sensacionalismo e selos de reputação por confirmações reais).
- **Modelo de Negócio Sustentável:**
  - **Freemium (B2C):** mapa comunitário, feed e check-in gratuitos para impulsionar a rede; plano **Premium** com círculo ampliado, IA avançada de rotina, voz em tempo real e histórico.
  - **B2B e Parcerias:** planos para condomínios, escolas, universidades e empresas (com painel web dedicado), além de parcerias com seguradoras e empresas de monitoramento — **sem nunca comercializar dados pessoais sensíveis**.

### 4.3 Privacidade (LGPD) e Mitigação de Riscos

| Risco Real | Mitigação Aplicada |
|---|---|
| **Falsos positivos** | Escada gradual de 3 níveis, janela de tolerância e aviso automático contra palavras-gatilho curtas (`triggerPhraseWarning`). |
| **Exposição da vítima** | Alertas de Nível 3 vão apenas ao círculo de confiança e autoridades; nenhuma publicação comunitária sem *opt-in* prévio. |
| **Boatos / linchamento virtual** | Validação por proximidade geográfica (PostGIS), votos de confirmação da comunidade e selos para autores verificados. |
| **Privacidade e LGPD** | Consentimentos granulares (`ConsentType`), hashes irreversíveis para PINs/tokens e exclusão total atômica via `DELETE /users/me`. |
| **Força bruta no PIN** | Bloqueio temporário (`HTTP 429`) após 5 tentativas incorretas (`PIN_MAX_ATTEMPTS` / `PIN_LOCKOUT_SECONDS`). |

### 4.4 Fronteira de Escopo (Implementado no Repo vs. Roadmap)

| Fase | Entregas |
|---|---|
| **Já implementado neste repositório (Etapa 1 — Fundação)** | Monorepo completo (`apps/api`, `apps/mobile`, `packages/shared`); autenticação OTP + JWT com rotação de refresh token; onboarding completo (consentimentos LGPD, PIN normal + PIN de coação indistinguível com lockout, personas + contato principal, palavras-gatilho normalizadas, códigos sim/não, contatos de emergência); tela de configurações protegida por PIN; exclusão total LGPD; testes automatizados (Vitest). |
| **Próximas etapas do MVP (Hackathon)** | Chat disfarçado com `TextAIProvider`; motor de risco (`RiskLevel` 0–3); mapa interativo de ocorrências + feed com confirmação por proximidade; fluxo demonstrável da escada de verificação + painel simulado de autoridades; protótipo visual do modo *"Estamos Juntos"*. |
| **Evolução Pós-Hackathon (Produção)** | Detecção real de rotas habituais *on-device* / PostGIS; ligações por voz em tempo real (`VoiceAIProvider`); geofencing multiusuário contínuo; portal para jornalistas verificados; integração institucional com guardas municipais e órgãos de segurança pública. |

---

## 5. Ferramentas, Modelos e APIs Utilizadas

Nossa stack foi desenhada com **arquitetura limpa baseada em adapters** — o núcleo de negócio nunca fica acoplado a um único fornecedor de SMS, telefonia ou IA.

### 5.1 Ferramentas, Frameworks e Infraestrutura (Em uso no código)

| Camada | Tecnologias e Bibliotecas | Papel no Projeto |
|---|---|---|
| **Backend / API** | **Node.js 20+**, **TypeScript**, **NestJS 11** (`@nestjs/core`, `@nestjs/jwt`, `@nestjs/config`, `class-validator`, `class-transformer`) | API REST modular (`auth`, `pins`, `settings`, `users`, `sms`), guards JWT e validação declarativa de DTOs |
| **App Mobile** | **React Native 0.88**, **React 19**, **Expo (~58)**, **Expo Router**, **expo-secure-store** | Aplicativo iOS/Android com navegação baseada em arquivos, 10 telas de onboarding e armazenamento seguro de tokens |
| **Pacote Compartilhado** | **npm Workspaces** (`@hackai/shared`) | Fonte única de verdade para enums (`RiskLevel`, `EventType`, `ConsentType`, `PersonaRelation`, `VoiceGender`), DTOs e validações |
| **Banco de Dados** | **PostgreSQL 16 + PostGIS** (`postgis/postgis:16-3.4`) + **Prisma ORM 6** | Persistência relacional com migrations versionadas, `onDelete: Cascade` (LGPD) e suporte nativo a consultas geoespaciais por proximidade |
| **Filas e Cache** | **Redis 7** (`redis:7-alpine`) via **Docker Compose** | Infraestrutura pronta para agendamento server-side da escada de verificação (BullMQ) mesmo com o app fechado |
| **Segurança e Qualidade** | **bcryptjs**, **Vitest**, **ESLint**, **Prettier**, **Docker** | Hashing de PINs/tokens com proteção contra timing leak, testes unitários de regras críticas e padronização do código |

### 5.2 APIs Externas e Arquitetura de Modelos de IA

| Categoria | API / Provedor / Modelo | Status no Repositório | Como é Utilizado |
|---|---|---|---|
| **SMS / OTP e Alertas** | **Twilio REST API** (`TwilioSmsProvider`) + `ConsoleSmsProvider` | **Implementado** (`apps/api/src/sms/sms.provider.ts`) | Integração direta via `fetch` com a REST API da Twilio (sem SDK pesado) para envio de OTP e alertas de emergência por SMS; modo `console` para desenvolvimento local |
| **Modelo de Texto (LLM)** | Interface desacoplada **`TextAIProvider`** (compatível com modelos de linguagem como **Gemini**, **OpenAI** ou outro LLM via adapter) | **Especificado** (`instrucoes/02-chat-disfarcado.md`) | Executa **duas chamadas paralelas** por mensagem: (1) geração de resposta natural no personagem da Persona; (2) extração invisível de sinais de risco em **JSON estruturado** validado por schema, combinada com detecção determinística de palavras-gatilho |
| **Modelos de Voz (TTS / STT / Realtime)** | Interface desacoplada **`VoiceAIProvider`** (TTS, STT e streaming de voz via WebSocket) | **Especificado** (`instrucoes/06-escada-e-ligacao-com-ia.md`) | Gera áudios realistas da Persona na Etapa 2 da escada, conduz ligações simuladas de baixa latência (~1,5 s) na Etapa 3 e transcreve respostas em tempo real (STT) para detecção contínua de risco e palavras-gatilho faladas |
| **Notificações, Chamadas e Telefonia** | **FCM (Android)**, **APNs / PushKit (iOS)**, **CallKit / ConnectionService** e **`TelephonyProvider`** (Twilio Voice) | **Especificado** (`instrucoes/00` e `06`) | Entrega de notificações discretas, simulação de tela nativa de chamada recebida e futura telefonia real |

---

## 6. Arquitetura e Estrutura do Monorepo

```text
┌─────────────────────────────┐         ┌──────────────────────────────────────┐
│  App Mobile (apps/mobile)   │  HTTPS  │     API Backend (apps/api)           │
│  React Native + Expo Router │ ──────► │     NestJS 11 + Prisma ORM           │
│  SecureStore + Auto-Refresh │         │  auth / pins / settings / users / sms│
└──────────────┬──────────────┘         └───────────┬──────────────┬───────────┘
               │                                    │              │
               ▼                                    ▼              ▼
┌─────────────────────────────┐         ┌───────────────────┐ ┌────────────────┐
│  Pacote Compartilhado       │         │ PostgreSQL 16     │ │ Redis 7        │
│  packages/shared            │         │ + PostGIS         │ │ (filas/escada) │
│  DTOs, Enums, Validações    │         └───────────────────┘ └────────────────┘
└─────────────────────────────┘                    │
                                                   ▼
                                        ┌──────────────────────────────────────┐
                                        │  Provedores Externos (Adapters)      │
                                        │  SmsProvider (Twilio / Console)      │
                                        │  TextAIProvider • VoiceAIProvider    │
                                        └──────────────────────────────────────┘
```

```text
hack-ai/
├── apps/
│   ├── api/                      # Backend NestJS + Prisma (PostgreSQL/PostGIS)
│   │   ├── prisma/               # schema.prisma + migrations versionadas
│   │   └── src/
│   │       ├── auth/             # OTP por SMS, JWT access + refresh rotation, logout
│   │       ├── pins/             # Hash bcrypt, validação indistinguível, lockout 429
│   │       ├── settings/         # Consentimentos, personas, gatilhos, códigos, contatos
│   │       ├── users/            # Perfil (/users/me) e exclusão completa (LGPD)
│   │       ├── sms/              # Adapter SmsProvider (ConsoleSmsProvider + TwilioSmsProvider)
│   │       └── common/           # PrismaService, EventsService, AuthGuard, @UserId
│   └── mobile/                   # App Expo + Expo Router (TypeScript)
│       └── src/
│           ├── app/              # Rotas: login, onboarding/* (10 telas), (main)/*
│           ├── components/       # Kit de UI (ui.tsx) + editores reutilizáveis
│           └── lib/              # Cliente HTTP com auto-refresh (api.ts), sessão, hooks
├── packages/
│   └── shared/                   # Fonte única de verdade (@hackai/shared)
│       └── src/                  # risk.ts, events.ts, consents.ts, personas.ts, validation.ts, dto.ts
├── instrucoes/                   # Especificação arquitetural das etapas (Mensagens 0 a 7)
└── docker-compose.yml            # PostgreSQL (PostGIS 16) + Redis 7
```

---

## 7. Exemplos de Utilização Real do Código

Todos os trechos abaixo são reais e correspondem exatamente às interfaces, rotas e regras implementadas neste repositório.

### Exemplo 1 — Fluxo completo de Onboarding, Coação Silenciosa e LGPD via API (`curl`)

Com a API rodando (`npm run dev:api`), você pode exercitar todo o ciclo de proteção ponta a ponta:

```bash
# 1. Solicitar código OTP (em dev, o código aparece no terminal da API em [SMS → +55...])
curl -X POST http://localhost:3000/auth/otp/request \
  -H 'Content-Type: application/json' \
  -d '{"phone":"+5511999998888"}'

# 2. Verificar código OTP e obter accessToken + refreshToken
curl -X POST http://localhost:3000/auth/otp/verify \
  -H 'Content-Type: application/json' \
  -d '{"phone":"+5511999998888","code":"000000","name":"Maria"}'

# Guarde o accessToken retornado para as chamadas abaixo:
export TOKEN="COLE_SEU_ACCESS_TOKEN_AQUI"

# 3. Salvar consentimentos granulares (LGPD)
curl -X PUT http://localhost:3000/consents \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "consents": [
      {"type":"BACKGROUND_LOCATION","granted":true},
      {"type":"NOTIFICATIONS","granted":true},
      {"type":"MICROPHONE","granted":true},
      {"type":"EVIDENCE_RECORDING","granted":false}
    ]
  }'

# 4. Definir PIN normal (1234) e PIN de coação (9876) — salvos apenas como hash bcrypt
curl -X PUT http://localhost:3000/pins \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"pinNormal":"1234","pinCoacao":"9876"}'

# 5. Validar o PIN de coação — retorna EXATAMENTE {"ok":true}, igual ao PIN normal,
#    mas grava silenciosamente o evento DURESS_PIN_USED na tabela `events`
curl -X POST http://localhost:3000/pins/validate \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"pin":"9876"}'

# 6. Criar uma Persona (contato falso interpretado pela IA) e defini-la como contato principal
curl -X POST http://localhost:3000/personas \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "displayName": "Mãe",
    "relation": "MAE",
    "speechStyle": "Carinhosa, usa diminutivos e sempre pergunta se já jantei",
    "voiceGender": "FEMININO"
  }'

# Troque PERSONA_ID pelo `id` retornado acima:
curl -X POST http://localhost:3000/personas/PERSONA_ID/main-contact \
  -H "Authorization: Bearer $TOKEN"

# 7. Cadastrar palavra-gatilho, códigos combinados e contato de emergência
curl -X POST http://localhost:3000/trigger-phrases \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"phrase":"esqueci a chave azul"}'

curl -X PUT http://localhost:3000/coded-answers \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"phraseImOk":"já comprei o pão","phraseNeedHelp":"acabou o café"}'

curl -X POST http://localhost:3000/emergency-contacts \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ana Silva","phone":"(11) 98888-7777"}'

# 8. Concluir onboarding e consultar resumo consolidado
curl -X POST http://localhost:3000/onboarding/complete -H "Authorization: Bearer $TOKEN"
curl -X GET  http://localhost:3000/settings/summary    -H "Authorization: Bearer $TOKEN"

# 9. Exclusão total de conta e dados (LGPD)
curl -X DELETE http://localhost:3000/users/me -H "Authorization: Bearer $TOKEN"
```

### Exemplo 2 — Regras de Domínio e Validações Compartilhadas (`@hackai/shared`)

Tanto o app mobile (`apps/mobile`) quanto a API NestJS (`apps/api`) importam diretamente de `@hackai/shared` (`packages/shared/src/`), mantendo regras idênticas no cliente e no servidor:

```ts
import {
  EventType,
  isValidPin,
  normalizePhone,
  normalizeTriggerPhrase,
  RISK_LEVEL_NAMES,
  RiskLevel,
  triggerPhraseWarning,
} from '@hackai/shared';

// 1. Normalização de telefone brasileiro para E.164
normalizePhone('(11) 98888-7777');
// => "+5511988887777"

// 2. Normalização e prevenção de falsos positivos em palavras-gatilho
const normalized = normalizeTriggerPhrase('  Esqueci a Chave Azul! ');
// => "esqueci a chave azul"

triggerPhraseWarning(normalized);
// => null (frase segura com 2+ palavras)

triggerPhraseWarning(normalizeTriggerPhrase('oi'));
// => "Frase muito curta ou comum pode gerar alarmes falsos. Prefira uma frase com 2+ palavras."

// 3. Validação de PIN (4 a 6 dígitos)
isValidPin('9876'); // => true
isValidPin('12a4'); // => false

// 4. Escala oficial de risco e eventos de auditoria compartilhados
const level = RiskLevel.PERIGO_IMINENTE; // 3
console.log(RISK_LEVEL_NAMES[level]);    // => "Perigo iminente"
console.log(EventType.DURESS_PIN_USED);  // => "DURESS_PIN_USED"
```

### Exemplo 3 — Consumo Tipado da API no App Mobile (`apps/mobile/src/lib/api.ts`)

O cliente `api<T>()` injeta o `Bearer token` salvo no `expo-secure-store` e, ao receber `401 Unauthorized`, tenta renovar automaticamente via `/auth/refresh` antes de repetir a requisição:

```ts
import {
  Persona,
  PersonaRelation,
  SettingsSummary,
  ValidatePinResult,
  VoiceGender,
} from '@hackai/shared';
import { api } from '../lib/api';

// Criar uma persona de IA a partir de uma tela do app
const persona = await api<Persona>('/personas', {
  method: 'POST',
  body: {
    displayName: 'Carol',
    relation: PersonaRelation.AMIGA,
    speechStyle: 'Descontraída, manda mensagens curtas e usa gírias',
    voiceGender: VoiceGender.FEMININO,
  },
});

// Marcar como contato principal da escada de verificação
await api(`/personas/${persona.id}/main-contact`, { method: 'POST' });

// Validar PIN na tela de configurações (resposta idêntica para PIN normal e coação)
const { ok } = await api<ValidatePinResult>('/pins/validate', {
  method: 'POST',
  body: { pin: '9876' },
});

// Carregar todas as configurações do usuário em uma única chamada
const summary = await api<SettingsSummary>('/settings/summary');
```

### Exemplo 4 — Discrição em Código: Validação Indistinguível de PIN (`apps/api/src/pins/pins.service.ts`)

Para impedir que um agressor descubra qual PIN foi digitado — inclusive por diferença de tempo de resposta —, `PinsService.validatePin` compara **os dois hashes em paralelo** e devolve `{ ok: true }` em ambos os casos:

```ts
// Trecho real de apps/api/src/pins/pins.service.ts
const [matchNormal, matchDuress] = await Promise.all([
  bcrypt.compare(pin, pins.pinNormalHash),
  bcrypt.compare(pin, pins.pinDuressHash),
]);

if (!matchNormal && !matchDuress) {
  await this.registerFailedAttempt(userId, pins.failedAttempts + 1);
  return { ok: false };
}

await this.prisma.userPins.update({
  where: { userId },
  data: { failedAttempts: 0, lockedUntil: null },
});

if (matchDuress) {
  // Dispara registro silencioso de nível 3 sem alterar a resposta ao cliente
  await this.events.log({ userId, type: EventType.DURESS_PIN_USED });
}
await this.events.log({ userId, type: EventType.PIN_VALIDATED });
return { ok: true };
```

### Exemplo 5 — Exclusão Total de Dados / LGPD (`apps/api/src/users/users.controller.ts`)

A exclusão de conta apaga atomicamente o usuário, todas as relações em cascata (`onDelete: Cascade`) e registros pré-cadastro vinculados ao telefone:

```ts
// Trecho real de apps/api/src/users/users.controller.ts
@Delete('me')
@HttpCode(204)
async deleteMe(@UserId() userId: string) {
  const user = await this.prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { phone: true },
  });
  await this.prisma.$transaction([
    this.prisma.otpCode.deleteMany({ where: { phone: user.phone } }),
    this.prisma.event.deleteMany({ where: { phone: user.phone } }),
    this.prisma.user.delete({ where: { id: userId } }),
  ]);
}
```

---

## 8. Passo a Passo para Testar (Do Zero — Guia para Jurados)

> **Sem chaves pagas obrigatórias:** o projeto roda **100% localmente** com os valores padrão de `.env.example`. Em desenvolvimento (`SMS_PROVIDER=console`), o código OTP do login é exibido diretamente no terminal da API — não é preciso criar conta na Twilio para testar.

### 8.1 Pré-requisitos

| Ferramenta | Versão / Como instalar | Obrigatória? |
|---|---|---|
| **Git** | https://git-scm.com | Sim |
| **Node.js + npm** | **20+** (`brew install node` ou https://nodejs.org) | Sim |
| **Docker Desktop** | https://www.docker.com/products/docker-desktop/ (precisa estar aberto/rodando) | Sim (sobe PostgreSQL/PostGIS + Redis) |
| **Expo Go** (celular) ou Emulador iOS/Android | App Store / Play Store | Opcional (para testar o app mobile visualmente; também é possível testar toda a API via `curl` ou `npm run test`) |

### 8.2 Clonar, instalar e configurar do zero

Execute os comandos abaixo na ordem em um terminal:

```bash
# 1. Clonar o repositório e entrar na pasta
git clone https://github.com/PedroOhashi/Hack-AI.git
cd Hack-AI

# 2. Instalar dependências de todos os workspaces (api, mobile e shared)
npm install

# 3. Criar os dois arquivos de variáveis de ambiente a partir dos exemplos
cp .env.example .env                    # lido pela API (fallback da raiz)
cp apps/api/.env.example apps/api/.env  # lido pela API e pelo Prisma CLI

# 4. Subir PostgreSQL 16 (com PostGIS) e Redis 7 via Docker Compose
npm run db:up

# 5. Compilar o pacote compartilhado @hackai/shared (OBRIGATÓRIO antes de rodar API/app)
npm run build --workspace packages/shared

# 6. Gerar o Prisma Client e aplicar todas as migrations no banco
npm run db:generate --workspace apps/api
npm run db:migrate
```

### 8.3 Variáveis de Ambiente

Os arquivos `.env` (raiz) e `apps/api/.env` já vêm preenchidos com valores funcionais para execução local. Veja o papel de cada variável:

| Variável | Arquivo | Valor Padrão (Local) | Obrigatória? | Descrição |
|---|---|---|---|---|
| `DATABASE_URL` | `.env` e `apps/api/.env` | `postgresql://hackai:hackai@localhost:5432/hackai` | **Sim** | Conexão com o PostgreSQL/PostGIS subido pelo `docker-compose.yml` |
| `REDIS_URL` | `.env` e `apps/api/.env` | `redis://localhost:6379` | **Sim** | Conexão com o Redis (filas da escada de verificação) |
| `API_PORT` | `.env` e `apps/api/.env` | `3000` | Não (padrão `3000`) | Porta HTTP da API NestJS |
| `NODE_ENV` | `.env` e `apps/api/.env` | `development` | Não | Ambiente de execução (`development` / `production`) |
| `JWT_ACCESS_SECRET` | `.env` e `apps/api/.env` | `troque-este-segredo-de-acesso` | **Sim** | Chave de assinatura do JWT de acesso (trocar em produção) |
| `JWT_REFRESH_SECRET` | `.env` e `apps/api/.env` | `troque-este-segredo-de-refresh` | **Sim** | Chave de assinatura do refresh token (trocar em produção) |
| `JWT_ACCESS_TTL` | `.env` e `apps/api/.env` | `15m` | Não | Expiração do access token |
| `JWT_REFRESH_TTL` | `.env` e `apps/api/.env` | `30d` | Não | Expiração do refresh token |
| `OTP_TTL_SECONDS` | `.env` e `apps/api/.env` | `300` | Não | Validade do código OTP (em segundos) |
| `OTP_MAX_ATTEMPTS` | `.env` e `apps/api/.env` | `5` | Não | Máximo de tentativas erradas antes de invalidar o OTP |
| `SMS_PROVIDER` | `.env` e `apps/api/.env` | `console` | **Sim** | `console` (imprime o OTP no terminal — recomendado para avaliação) ou `twilio` |
| `TWILIO_ACCOUNT_SID` | `.env` | *(vazio)* | Apenas se `SMS_PROVIDER=twilio` | SID da conta Twilio |
| `TWILIO_AUTH_TOKEN` | `.env` | *(vazio)* | Apenas se `SMS_PROVIDER=twilio` | Token da API Twilio |
| `TWILIO_FROM_NUMBER` | `.env` | *(vazio)* | Apenas se `SMS_PROVIDER=twilio` | Número remetente Twilio em formato E.164 |
| `PIN_MAX_ATTEMPTS` | `.env` e `apps/api/.env` | `5` | Não | Tentativas erradas de PIN antes do bloqueio temporário (`HTTP 429`) |
| `PIN_LOCKOUT_SECONDS` | `.env` e `apps/api/.env` | `300` | Não | Duração do bloqueio de PIN em segundos |
| `EXPO_PUBLIC_API_URL` | Terminal (Mobile) | *(detecção automática do IP local)* | Opcional | Sobrescreve a URL da API no app mobile (ex.: `http://192.168.1.10:3000`) |

### 8.4 Iniciar a API e o App Mobile

Abra **dois terminais** na raiz do projeto (`Hack-AI/`):

```bash
# Terminal 1 — Subir a API NestJS
npm run dev:api
# Aguarde a mensagem: "API ouvindo em http://localhost:3000"
```

```bash
# Terminal 2 — Subir o App Mobile (Expo)
npm run dev:mobile
```

No Terminal 2 (Expo DevTools), escolha como abrir o app:
- **Celular físico (mais rápido):** instale o **Expo Go**, conecte celular e computador na mesma rede Wi-Fi e escaneie o QR code.
- **Emulador/Simulador:** pressione `a` (Android) ou `i` (iOS).
- **Web (navegador):** pressione `w`.
- Se o celular não encontrar a API automaticamente, rode: `EXPO_PUBLIC_API_URL=http://<IP_DA_SUA_MAQUINA>:3000 npm run dev:mobile`.

### 8.5 Roteiro Guiado de Testes (3 formas de validar o projeto)

#### Teste A — Validação automática (Testes Unitários e Tipagem)
```bash
npm run test       # Executa Vitest em apps/api e packages/shared
npm run typecheck  # Valida tipos TypeScript em todos os workspaces
```
Os testes verificam automaticamente:
- PIN normal e PIN de coação retornam resposta **idêntica** (`{ ok: true }`);
- Apenas o PIN de coação registra o evento interno `DURESS_PIN_USED`;
- Bloqueio `HTTP 429` após 5 tentativas incorretas de PIN;
- Normalização de telefones brasileiros para E.164 e alerta de palavras-gatilho curtas.

#### Teste B — Fluxo completo pelo App Mobile + Inspeção do Banco
1. No app aberto, informe um telefone (ex.: `11999998888`) e toque para solicitar o código.
2. Olhe o **Terminal 1 (API)** e copie o código de 6 dígitos impresso na linha `[SMS → +5511999998888]`.
3. Digite o código no app e percorra as **10 telas do onboarding**: consentimentos LGPD, PIN normal (ex.: `1234`), PIN de coação (ex.: `9876`), criação de uma Persona (ex.: *"Mãe"*), escolha do contato principal, palavra-gatilho (ex.: *"esqueci a chave azul"*), respostas codificadas e contato de emergência.
4. Na tela principal, acesse **Configurações** e digite o **PIN de coação (`9876`)** — observe que a tela desbloqueia **exatamente igual** ao PIN normal, sem nenhum alerta visual.
5. Em um terceiro terminal, abra o Prisma Studio (`npm run db:studio`), acesse a tabela **`events`** e confirme que o evento **`DURESS_PIN_USED`** foi gravado silenciosamente no banco.
6. Por fim, teste a **exclusão de conta (LGPD)** em Configurações e confirme no Prisma Studio que o usuário e todos os seus dados foram apagados.

#### Teste C — Fluxo completo via Terminal (`curl`)
Caso prefira testar o backend sem abrir o app mobile, basta executar os comandos prontos da [Seção 7 — Exemplo 1](#exemplo-1--fluxo-completo-de-onboarding-coação-silenciosa-e-lgpd-via-api-curl) com a API rodando em `http://localhost:3000`.

### 8.6 Solução Rápida de Problemas (Troubleshooting)

- **Erro ao rodar `npm run db:up`:** verifique se o Docker Desktop está aberto e se as portas `5432` (Postgres) ou `6379` (Redis) não estão ocupadas por outro serviço local.
- **Erro `Cannot find module '@hackai/shared'`:** rode `npm run build --workspace packages/shared`.
- **Erro `@prisma/client did not initialize yet`:** rode `npm run db:generate --workspace apps/api`.
- **App no celular não conecta na API:** garanta que computador e celular estão na mesma rede Wi-Fi e informe o IP local via `EXPO_PUBLIC_API_URL=http://<SEU_IP>:3000 npm run dev:mobile`.

> **Nota sobre build nativo:** nas próximas etapas do roadmap (localização em segundo plano, push VoIP e tela de chamada nativa), o app utilizará *development build* (`npx expo run:ios` / `eas build`), pois o Expo Go não inclui esses módulos nativos. Para toda a etapa atual, o Expo Go é suficiente.

---

## 9. Referência Completa de Endpoints da API

Todas as rotas — exceto `/auth/otp/*` e `/auth/refresh` — exigem `Authorization: Bearer <accessToken>`.

| Grupo | Método | Rota | Descrição |
|---|---|---|---|
| **Auth** | `POST` | `/auth/otp/request` | Envia código OTP por SMS (dev: console; prod: Twilio) |
| **Auth** | `POST` | `/auth/otp/verify` | Valida OTP → `{ accessToken, refreshToken, isNewUser }` |
| **Auth** | `POST` | `/auth/refresh` | Rotaciona o par de tokens |
| **Auth** | `POST` | `/auth/logout` | Revoga os refresh tokens do usuário |
| **Usuário** | `GET` / `PATCH` / `DELETE` | `/users/me` | Consulta, renomeia ou **exclui** conta e todos os dados (LGPD) |
| **PINs** | `PUT` | `/pins` | Define PIN normal + PIN de coação (hashes `bcrypt`) |
| **PINs** | `POST` | `/pins/validate` | Valida PIN → `{ ok }` **idêntico** para ambos; lockout `429` após 5 erros |
| **Config** | `PUT` | `/consents` | Salva consentimentos granulares (`ConsentType`) |
| **Config** | `GET` / `POST` | `/personas` | Lista ou cria persona de IA (máx. 5) |
| **Config** | `PATCH` / `DELETE` | `/personas/:id` | Edita ou remove persona |
| **Config** | `POST` | `/personas/:id/main-contact` | Define a persona como contato principal |
| **Config** | `GET` / `POST` / `DELETE` | `/trigger-phrases` | Palavras-gatilho (máx. 10, únicas normalizadas) |
| **Config** | `PUT` | `/coded-answers` | Frases combinadas (*"estou bem"* / *"preciso de ajuda"*) |
| **Config** | `GET` / `POST` / `PATCH` / `DELETE` | `/emergency-contacts` | Contatos de emergência (máx. 5, normalizados para E.164) |
| **Config** | `GET` | `/settings/summary` | Resumo consolidado de todas as configurações |
| **Config** | `POST` | `/onboarding/complete` | Conclui o onboarding após validar os requisitos mínimos |

---

## 10. Comandos do Dia a Dia e Testes

| Comando | O que faz |
|---|---|
| `npm run dev:api` | Inicia a API NestJS em modo watch (porta 3000) |
| `npm run dev:mobile` | Inicia o servidor Expo/Metro do app mobile |
| `npm run test` | Executa todos os testes automatizados (Vitest em `apps/api` e `packages/shared`) |
| `npm run typecheck` | Verificação de tipos TypeScript em todos os workspaces |
| `npm run lint` | Lint com ESLint no app mobile |
| `npm run format` | Formata o código com Prettier |
| `npm run db:up` / `npm run db:down` | Sobe ou encerra PostgreSQL (PostGIS) + Redis via Docker |
| `npm run db:migrate` | Aplica migrations pendentes do Prisma |
| `npm run db:studio` | Abre o Prisma Studio para inspecionar tabelas (ex.: `events` com `DURESS_PIN_USED`) |
