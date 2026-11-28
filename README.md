# Hack-AI — Segurança Comunitária e Proteção Pessoal com IA

> **"Quando pedir ajuda é difícil ou perigoso demais, o app pede por você."**

Um aplicativo que une **inteligência comunitária**, **mapa dinâmico de segurança** e **proteção pessoal proativa e discreta com IA**. Enquanto a comunidade compartilha e valida ocorrências em tempo real e acompanha notícias locais curadas, um assistente inteligente — configurado com consentimento explícito — aprende a rotina do usuário, atua como canal de socorro disfarçado de aplicativo de mensagens, oferece apoio imediato por chat ou simulação de presença (personas) e aciona contatos de confiança ou autoridades caso a pessoa não consiga responder.

---

## Sumário

1. [O que é o nosso problema?](#1-o-que-é-o-nosso-problema)
2. [Quem será beneficiado pela nossa solução?](#2-quem-será-beneficiado-pela-nossa-solução)
3. [Como a solução funciona?](#3-como-a-solução-funciona)
4. [Quando a solução é utilizada?](#4-quando-a-solução-é-utilizada)
5. [Onde atuamos e qual é o nosso escopo?](#5-onde-atuamos-e-qual-é-o-nosso-escopo)
6. [Por que usar nossa solução?](#6-por-que-usar-nossa-solução)
7. [Retenção Saudável, Privacidade (LGPD) e Mitigação de Riscos](#7-retenção-saudável-privacidade-lgpd-e-mitigação-de-riscos)
8. [Arquitetura e Estrutura do Monorepo](#8-arquitetura-e-estrutura-do-monorepo)
9. [Exemplos de Utilização Real do Código](#9-exemplos-de-utilização-real-do-código)
10. [Como Rodar Localmente](#10-como-rodar-localmente)
11. [Referência Completa de Endpoints da API](#11-referência-completa-de-endpoints-da-api)
12. [Comandos do Dia a Dia e Testes](#12-comandos-do-dia-a-dia-e-testes)
13. [Modelo de Negócio e Próximos Passos](#13-modelo-de-negócio-e-próximos-passos)

---

## 1. O que é o nosso problema?

A insegurança e a violência urbana atingem milhões de pessoas diariamente — desde pequenos furtos e assaltos em trajetos cotidianos até situações graves como violência doméstica, sequestros, desaparecimento de crianças ou idosos e acidentes em que a vítima fica inconsciente.

Hoje, quem tenta se proteger esbarra em três falhas estruturais críticas:

1. **Falta de previsibilidade sobre onde, como e quando o risco acontece:** informações sobre ocorrências ficam espalhadas em grupos de mensagens, redes sociais e boatos sem verificação, histórico ou georreferenciamento útil para desviar do perigo.
2. **Desconexão de quem está por perto:** moradores, amigos e pessoas próximas de uma ocorrência (que poderiam evitar a área ou ajudar em casos como crianças perdidas) não recebem alertas confiáveis em tempo hábil.
3. **Dependência de ação manual na hora da emergência:** aplicativos de emergência tradicionais exigem que a vítima aperte um botão de pânico, faça uma ligação ou fale explicitamente. Sob coação, com um agressor olhando a tela ou ouvindo a conversa, agir abertamente é impossível ou agrava o perigo.

---

## 2. Quem será beneficiado pela nossa solução?

A solução atende qualquer pessoa que viva em áreas com insegurança ou que deseje mais proteção e tranquilidade no dia a dia:

| Camada | Público Beneficiado | Principal Dor | Como o App Ajuda |
|---|---|---|---|
| **Principal** | Mulheres em deslocamento noturno ou risco de violência doméstica | Impossibilidade de pedir ajuda abertamente com agressor próximo | Chat disfarçado, PIN de coação silencioso, personas com áudio/ligação simulada e alerta automático |
| **Principal** | Moradores e trabalhadores urbanos (estudantes, motoristas de app, entregadores) | Exposição diária a furtos, assaltos e trajetos desconhecidos | Mapa de risco em tempo real, rotas seguras e análise preventiva por IA |
| **Principal** | Pais e responsáveis por crianças, adolescentes e idosos | Medo de desaparecimento, atrasos inesperados ou emergências sem aviso | Círculo de proteção consentido, modo *"Estamos Juntos"* e alerta comunitário opt-in |
| **Secundário** | Amigos, familiares, condomínios, associações de bairro e comércios | Falta de visibilidade confiável sobre quem amam e sobre a vizinhança | Tracker consentido, check-in *"Cheguei bem"* e feed hiperlocal verificado |
| **Ecossistema** | Jornalistas locais, órgãos de segurança pública, ONGs e seguradoras | Dificuldade de disseminar alertas verificados e receber contexto rápido | Aba de notícias verificadas e painel estruturado de incidentes (roadmap) |

---

## 3. Como a solução funciona?

O sistema segue um **princípio fundamental de discrição**: nada na tela, nas notificações ou na fala da IA revela para um observador externo que o app é de segurança ou que um alerta silencioso foi disparado.

A experiência combina quatro pilares integrados:

### 3.1 Configuração Inicial e Consentimento (LGPD por padrão)
No onboarding, o usuário concede permissões explícitas (`BACKGROUND_LOCATION`, `NOTIFICATIONS`, `MICROPHONE`, `EVIDENCE_RECORDING`) e configura:
- **PIN normal** (desbloqueia o app e cancela alertas) e **PIN de coação** (desbloqueia com resposta visual idêntica, mas registra alerta silencioso nível 3);
- **Personas** ("contatos falsos" interpretados pela IA, com nome, relação, estilo de fala e voz — ex.: mãe, amiga, irmão) e o **Contato Principal** responsável por ligações simuladas;
- **Palavras-gatilho** (frases comuns que elevam o risco imediatamente sem alterar o comportamento visível da IA) e **respostas codificadas** (*"estou bem"* / *"preciso de ajuda"*);
- **Contatos de emergência** e círculo de proteção.

### 3.2 Modo Security Analyst (Proteção Contínua em Background)
A IA aprende padrões de rotina (horários, trajetos habituais e movimentação) e avalia sinais em uma escala única de risco (**Nível 0 a 3**):

| Nível | Nome (`RiskLevel`) | Exemplo de Sinal | Ação do Sistema |
|---|---|---|---|
| `0` | `NORMAL` | Tudo dentro do esperado | Nenhuma |
| `1` | `ATENCAO` | Desvio de rota sem outros sinais | Inicia **Escada de Verificação** (notificação discreta → áudio → ligação com IA) |
| `2` | `RISCO_PROVAVEL` | Respostas evasivas ou ausência de resposta na escada | Alerta para a rede de apoio com contexto |
| `3` | `PERIGO_IMINENTE` | Palavra-gatilho, PIN de coação ou pedido codificado | Alerta imediato à rede de apoio + contatos de emergência (SMS + localização ao vivo) e painel de autoridades |

> **Regra de segurança:** o nível de risco de um incidente só **sobe** automaticamente; ele só desce ou é encerrado mediante o **PIN normal**.

### 3.3 Modo Chat Disfarçado e Simulação de Presença com IA
Ao se sentir vulnerável (perseguição, carro de aplicativo, trajeto noturno), o usuário inicia uma conversa com uma **Persona** no chat disfarçado. A IA avalia o contexto em tempo real, conversa naturalmente e pode **simular uma pessoa real** usando áudios realistas ou ligação simulada (ex.: um familiar avisando que está esperando na esquina). Se detectar sinais de ameaça, palavra-gatilho ou coação, dispara o protocolo silencioso em paralelo.

### 3.4 Modo Community, Tracker e "Estamos Juntos"
- **Mapa inteligente de risco e rotas seguras:** alimentado por relatos validados da comunidade e análise de padrões por IA (horário, tipo e recorrência).
- **Feed colaborativo e notícias curadas:** relatos em tempo real com confirmações por proximidade (*"vi perto dos banheiros"*) e aba de notícias pesquisadas por IA e publicadas por autores verificados.
- **Tracker conectado e Modo "Estamos Juntos" (Geofencing):** amigos e familiares compartilham localização consentida; em eventos, festas, shoppings ou viagens, o grupo define um **raio de proximidade** e todos são avisados instantaneamente se alguém sair do perímetro.
- **Alerta comunitário opcional (Opt-in):** nunca publica dados automaticamente; só notifica quem está perto mediante autorização prévia (ex.: desaparecimento de crianças ou idosos).

---

## 4. Quando a solução é utilizada?

| Momento de Uso | Modo Ativo | Exemplos Práticos |
|---|---|---|
| **Preventivo / Diário** | Community + Check-in | Consultar mapa antes de sair, escolher rota segura, esperar ônibus, pedir Uber ou tocar em *"Cheguei bem"*. |
| **Contínuo (24/7)** | Security Analyst (IA) | Rodando em segundo plano com baixo consumo, monitorando desvios relevantes sem interromper a rotina. |
| **Eventos e Grupo** | Modo *"Estamos Juntos"* | Shows, festas, shoppings, transporte coletivo ou viagens garantindo que ninguém se separe do raio do grupo. |
| **Vulnerabilidade Imediata** | Chat / Presença Simulada | Conversa ou ligação simulada com persona de IA para desescalonar situações suspeitas. |
| **Crise / Sem Resposta** | Escalonamento Nível 1–3 | Assalto, sequestro, violência doméstica ou acidente em que a vítima não pode pedir ajuda manualmente. |

---

## 5. Onde atuamos e qual é o nosso escopo?

### Plataformas e Estratégia Geográfica
- **Onde o produto roda:** Aplicativo móvel (**iOS e Android**, React Native + Expo) para uso diário, apoiado por backend NestJS + PostgreSQL/PostGIS + Redis e (no roadmap) **Painel Web** para contatos de confiança, condomínios e órgãos de segurança.
- **Onde começamos (Cidade-Piloto):** Lançamento focado em uma **micro-região de alta densidade** (bairro universitário, polo comercial ou rede de condomínios) para gerar efeito de rede e massa crítica de ocorrências antes da expansão bairro a bairro e cidade a cidade.

### Escopo do Repositório: Já Implementado vs. Roadmap

| Status | Entregas |
|---|---|
| **Implementado neste repositório (Etapa 1 — Fundação)** | Monorepo (`apps/api`, `apps/mobile`, `packages/shared`); autenticação por telefone + OTP com JWT + rotação de refresh token; onboarding completo (consentimentos LGPD, PIN normal + PIN de coação com resposta idêntica e lockout, personas + contato principal, palavras-gatilho normalizadas, códigos sim/não, contatos de emergência); tela de configurações protegida por PIN; exclusão total de conta (LGPD); testes automatizados (Vitest). |
| **Próximas etapas do MVP (Hackathon)** | Chat disfarçado com `TextAIProvider`; motor de risco (níveis 0–3); mapa interativo de ocorrências + feed com confirmação por proximidade; fluxo demonstrável da escada de verificação + painel simulado de autoridades; protótipo visual do modo *"Estamos Juntos"*. |
| **Pós-Hackathon (Produção)** | Detecção real de rotas habituais em background (*on-device* / PostGIS); ligações de voz em tempo real com `VoiceAIProvider`; geofencing multiusuário em produção; portal editorial para jornalistas verificados; integração institucional com guardas municipais e secretarias de segurança. |

---

## 6. Por que usar nossa solução?

| Capacidade / Diferencial | Apps de Emergência Comuns | Apps de Notícias / Crime | Hack-AI |
|---|---|---|---|
| Age sem a vítima precisar apertar botão | Não | Não | **Sim (IA proativa)** |
| PIN de coação e chat disfarçado indistinguíveis | Não | Não | **Sim (discrição nativa)** |
| Escalonamento gradual (3 níveis) que evita falsos alarmes | Não | Não | **Sim** |
| Simulação de presença por chat / áudio / ligação com IA | Não | Não | **Sim (Personas)** |
| Modo *"Estamos Juntos"* (raio de proximidade em grupo) | Não | Não | **Sim (Geofencing)** |
| Comunidade e mapa de incidência em tempo real | Pouca | Parcial | **Sim (IA + comunidade)** |
| Controle rigoroso de privacidade e exclusão total (LGPD) | Variável | Variável | **Nativo** |

---

## 7. Retenção Saudável, Privacidade (LGPD) e Mitigação de Riscos

Nosso objetivo é gerar frequência de uso por **utilidade diária**, nunca por medo ou alarmismo (check-in *"Cheguei bem"*, consulta de rota segura, resumo semanal do bairro e selos de reputação por confirmações reais).

| Risco | Mitigação no Produto e no Código |
|---|---|
| **Falsos positivos** | Escada gradual (Nível 1 → 2 → 3), janela de tolerância e aviso automático no cadastro de palavras-gatilho curtas (`triggerPhraseWarning`). |
| **Exposição da vítima sob coação** | `POST /pins/validate` retorna `{ "ok": true }` e executa comparação contra ambos os hashes `bcrypt` em paralelo para manter resposta e tempo idênticos. |
| **Denúncias falsas / boatos** | Validação por proximidade geográfica (PostGIS), votos de confirmação e selo para autores verificados. |
| **Privacidade e LGPD** | Consentimentos granulares (`ConsentType`), hashes irreversíveis para PINs e tokens, e endpoint `DELETE /users/me` com limpeza em cascata + remoção de dados pré-cadastro em transação única. |
| **Tentativas de força bruta no PIN** | Bloqueio temporário (`HTTP 429`) após 5 tentativas incorretas (`PIN_MAX_ATTEMPTS` / `PIN_LOCKOUT_SECONDS`). |

---

## 8. Arquitetura e Estrutura do Monorepo

```text
┌─────────────────────────────┐         ┌──────────────────────────────────────┐
│  App Mobile (apps/mobile)   │  HTTPS  │     API Backend (apps/api)           │
│  React Native + Expo Router │ ──────► │     NestJS + Prisma ORM              │
│  SecureStore + Auto-Refresh │         │  auth / pins / settings / users / sms│
└──────────────┬──────────────┘         └───────────┬──────────────┬───────────┘
               │                                    │              │
               ▼                                    ▼              ▼
┌─────────────────────────────┐         ┌───────────────────┐ ┌────────────────┐
│  Pacote Compartilhado       │         │ PostgreSQL 16     │ │ Redis 7        │
│  packages/shared            │         │ + PostGIS         │ │ (filas/escada) │
│  DTOs, Enums, Validações    │         └───────────────────┘ └────────────────┘
└─────────────────────────────┘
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
│   │       ├── sms/              # Adapter de SMS (console em dev, Twilio em prod)
│   │       └── common/           # PrismaService, EventsService, AuthGuard, @UserId
│   └── mobile/                   # App Expo + Expo Router (TypeScript)
│       └── src/
│           ├── app/              # Rotas: login, onboarding/* (10 telas), (main)/*
│           ├── components/       # Kit de UI (ui.tsx) + editores reutilizáveis
│           └── lib/              # Cliente HTTP com auto-refresh (api.ts), sessão, hooks
├── packages/
│   └── shared/                   # Fonte única de verdade (@hackai/shared)
│       └── src/                  # risk.ts, events.ts, consents.ts, personas.ts, validation.ts, dto.ts
├── instrucoes/                   # Especificação das etapas (Mensagens 0 a 7)
└── docker-compose.yml            # PostgreSQL (PostGIS 16) + Redis 7
```

---

## 9. Exemplos de Utilização Real do Código

Abaixo estão exemplos reais extraídos diretamente da implementação atual do repositório, demonstrando como a API REST, o pacote compartilhado `@hackai/shared`, o app mobile e as regras de segurança funcionam na prática.

### Exemplo 1 — Fluxo completo de Onboarding, Coação Silenciosa e LGPD via API (`curl`)

Com a API rodando (`npm run dev:api`), você pode exercitar todo o ciclo de proteção:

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

Tanto o app React Native (`apps/mobile`) quanto a API NestJS (`apps/api`) importam diretamente de `@hackai/shared` (`packages/shared/src/`), evitando divergência entre regras de negócio do cliente e do servidor:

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

// 4. Escala oficial de risco compartilhada entre backend, mobile e motor de risco
const level = RiskLevel.PERIGO_IMINENTE; // 3
console.log(RISK_LEVEL_NAMES[level]);    // => "Perigo iminente"
console.log(EventType.DURESS_PIN_USED);  // => "DURESS_PIN_USED"
```

### Exemplo 3 — Consumo Tipado da API no App Mobile (`apps/mobile/src/lib/api.ts`)

O cliente `api<T>()` injeta automaticamente o `Bearer token` salvo no `expo-secure-store` e, ao receber `401 Unauthorized`, realiza **uma tentativa automática de refresh** (`/auth/refresh`) antes de repetir a requisição:

```ts
import {
  ConsentType,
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

// Validar PIN na tela de configurações (o app não sabe se foi PIN normal ou de coação)
const { ok } = await api<ValidatePinResult>('/pins/validate', {
  method: 'POST',
  body: { pin: '9876' },
});

// Carregar todas as configurações do usuário em uma única chamada
const summary = await api<SettingsSummary>('/settings/summary');
```

### Exemplo 4 — Discrição em Código: Validação Indistinguível de PIN (`apps/api/src/pins/pins.service.ts`)

Para impedir que um agressor descubra se o usuário digitou o PIN normal ou o PIN de coação — inclusive por diferença de latência (*timing attack*) —, `PinsService.validatePin` compara **os dois hashes em paralelo** e devolve exatamente `{ ok: true }` em ambos os casos:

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

A exclusão de conta garante remoção atômica do usuário, de todas as tabelas relacionadas (`onDelete: Cascade` no `schema.prisma`) e de registros pré-cadastro vinculados ao telefone:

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

## 10. Como Rodar Localmente

### Pré-requisitos

| Ferramenta | Como instalar | Para quê |
|---|---|---|
| Node.js 20+ | `brew install node` ou https://nodejs.org | API, mobile e scripts |
| Docker Desktop | https://www.docker.com/products/docker-desktop/ | PostgreSQL (PostGIS) + Redis |
| Xcode Command Line Tools (macOS) | `xcode-select --install` | Compilar dependências nativas |
| Expo Go (opcional) | App Store / Play Store no celular | Testar o app na etapa atual sem build nativo |

### Primeira execução (passo a passo)

```bash
# 1. Instalar dependências de todos os workspaces
npm install

# 2. Criar os arquivos de ambiente
cp .env.example .env                   # variáveis da API (raiz)
cp apps/api/.env.example apps/api/.env # usado pelo Prisma CLI

# 3. Subir PostgreSQL (com PostGIS) e Redis
npm run db:up

# 4. Compilar o pacote compartilhado (obrigatório antes de rodar API/app)
npm run build --workspace packages/shared

# 5. Aplicar as migrations do banco
npm run db:migrate
```

### Rodando a API

```bash
npm run dev:api
```

A API sobe em `http://localhost:3000`. Em desenvolvimento (`SMS_PROVIDER=console`), o código OTP do login é impresso no console da API (procure por `[SMS → +55...]`).

### Rodando o App Mobile

```bash
npm run dev:mobile
```

- **Celular físico:** abra o Expo Go e escaneie o QR code (computador e celular na mesma rede Wi-Fi; o app detecta o IP automaticamente).
- **Emulador/Simulador:** pressione `a` (Android) ou `i` (iOS) no terminal do Expo.
- **URL customizada da API:** `EXPO_PUBLIC_API_URL=http://192.168.1.10:3000 npm run dev:mobile`.

> **Nota:** nas próximas etapas (localização em segundo plano, notificações push e chamadas nativas), o app utilizará *development build* (`npx expo run:ios` / `eas build`), pois o Expo Go não expõe esses módulos nativos.

---

## 11. Referência Completa de Endpoints da API

Todas as rotas — exceto `/auth/otp/*` e `/auth/refresh` — exigem o cabeçalho `Authorization: Bearer <accessToken>`.

### Autenticação
| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/auth/otp/request` | Envia código OTP por SMS (dev: console) |
| `POST` | `/auth/otp/verify` | Valida OTP → `{ accessToken, refreshToken, isNewUser }` |
| `POST` | `/auth/refresh` | Rotaciona o par de tokens |
| `POST` | `/auth/logout` | Revoga os refresh tokens do usuário |

### Usuário e PINs
| Método | Rota | Descrição |
|---|---|---|
| `GET` / `PATCH` / `DELETE` | `/users/me` | Consulta, renomeia ou **exclui** conta e todos os dados (LGPD) |
| `PUT` | `/pins` | Define PIN normal e PIN de coação (hashes `bcrypt`) |
| `POST` | `/pins/validate` | Valida PIN → `{ ok }` **idêntico** para ambos; lockout `429` após 5 erros |

### Configurações e Onboarding
| Método | Rota | Descrição |
|---|---|---|
| `PUT` | `/consents` | Salva consentimentos granulares (`ConsentType`) |
| `GET` / `POST` | `/personas` | Lista ou cria persona de IA (máx. 5) |
| `PATCH` / `DELETE` | `/personas/:id` | Edita ou remove persona |
| `POST` | `/personas/:id/main-contact` | Define a persona como contato principal |
| `GET` / `POST` / `DELETE` | `/trigger-phrases` | Gerencia palavras-gatilho (máx. 10, únicas normalizadas) |
| `PUT` | `/coded-answers` | Salva frases combinadas (*"estou bem"* / *"preciso de ajuda"*) |
| `GET` / `POST` / `PATCH` / `DELETE` | `/emergency-contacts` | Gerencia contatos de emergência (máx. 5, telefone E.164) |
| `GET` | `/settings/summary` | Retorna resumo consolidado das configurações |
| `POST` | `/onboarding/complete` | Conclui o onboarding após validar os requisitos mínimos |

---

## 12. Comandos do Dia a Dia e Testes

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

---

## 13. Modelo de Negócio e Próximos Passos

### Hipóteses de Monetização
- **Freemium (B2C):** acesso gratuito ao mapa comunitário, feed de ocorrências e check-in básico para maximizar o efeito de rede; plano **Premium** com círculo de proteção ampliado, IA avançada de rotina, simulação de voz em tempo real e histórico estendido.
- **Planos B2B:** licenciamento para condomínios, escolas, universidades e empresas com painel dedicado de acompanhamento.
- **Parcerias Estratégicas:** seguradoras e empresas de monitoramento — sempre sem comercialização de dados pessoais sensíveis.

### Próximos Passos
1. Validar sensibilidade dos alertas e UX de discrição em entrevistas curtas com usuárias reais.
2. Implementar as próximas etapas documentadas em [`instrucoes/`](./instrucoes/00-contexto-geral.md) (chat disfarçado com IA, motor de risco, rede de apoio, rota habitual e ligação com IA).
3. Definir cidade/bairro piloto e parceiros locais (universidades, associações de bairro ou condomínios).
4. Iniciar integração institucional gradual com guardas municipais e órgãos de segurança pública.
