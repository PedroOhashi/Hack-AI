# Hack-AI

Canal de socorro discreto disfarçado de aplicativo de mensagens. Este repositório
contém o protótipo implementado na **Mensagem 1** (fundação + configuração inicial):

- `apps/api` — backend NestJS + PostgreSQL (Prisma)
- `apps/mobile` — app Expo (React Native) + Expo Router
- `packages/shared` — tipos, enums e validações compartilhadas

O que já funciona: cadastro/login por telefone + código OTP, onboarding completo
(consentimentos, PIN normal e PIN de coação, personas, contato principal,
palavras-gatilho, códigos de resposta combinados, contatos de emergência),
tela de configurações protegida por PIN, logout e exclusão de conta (LGPD).

---

## 1. Pré-requisitos (Mac)

| Ferramenta | Como instalar | Para quê |
|---|---|---|
| Node.js 20+ | `brew install node` ou https://nodejs.org | API e scripts |
| Docker Desktop | https://www.docker.com/products/docker-desktop/ | PostgreSQL + Redis |
| Xcode Command Line Tools | `xcode-select --install` | compilar dependências nativas |
| Expo Go (opcional) | App Store / Play Store no celular | abrir o app sem build |

## 2. Primeira execução

```bash
# 1. Instalar dependências de todos os workspaces
npm install

# 2. Criar os arquivos de ambiente
cp .env.example .env                  # variáveis da API (raiz)
cp apps/api/.env.example apps/api/.env # usado pelo Prisma CLI

# 3. Subir PostgreSQL (com PostGIS) e Redis
npm run db:up

# 4. Compilar o pacote compartilhado (obrigatório antes de rodar a API/app)
npm run build --workspace packages/shared

# 5. Rodar as migrations do banco
npm run db:migrate
```

## 3. Rodando a API

```bash
npm run dev:api
```

A API sobe em http://localhost:3000. Em desenvolvimento, o código OTP do login
é **impresso no console da API** (procure por `[SMS → +55...]`).

## 4. Rodando o app

```bash
npm run dev:mobile
```

Isso abre o Expo DevTools. Opções:

- **Celular físico**: instale o Expo Go e escaneie o QR code. O app descobre o
  IP da sua máquina automaticamente para falar com a API na porta 3000
  (celular e computador precisam estar na mesma rede Wi-Fi).
- **Emulador/simulador**: pressione `a` (Android) ou `i` (iOS) no terminal.

Se precisar apontar a API para outro endereço, defina `EXPO_PUBLIC_API_URL`
(ex.: `EXPO_PUBLIC_API_URL=http://192.168.1.10:3000 npm run dev:mobile`).

> Nota: nas próximas etapas (localização em segundo plano, push, chamadas) o app
> vai precisar de um *development build* (`npx expo run:ios` / `eas build`),
> porque Expo Go não inclui esses recursos. Nesta etapa, Expo Go é suficiente.

## 5. Comandos do dia a dia

| Comando | O que faz |
|---|---|
| `npm run dev:api` | API em modo watch (porta 3000) |
| `npm run dev:mobile` | Metro/Expo dev server |
| `npm run test` | Todos os testes (todos os workspaces) |
| `npm run typecheck` | Verificação de tipos |
| `npm run lint` | Lint (ESLint no app) |
| `npm run format` | Formatar com Prettier |
| `npm run db:up` / `npm run db:down` | Sobe/desce Postgres + Redis |
| `npm run db:migrate` | Aplica migrations pendentes |
| `npm run db:studio` | Prisma Studio (inspeção visual do banco) |

## 6. Endpoints da API

Autenticação (todos os demais exigem `Authorization: Bearer <accessToken>`):

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/otp/request` | Envia código OTP por SMS (dev: console) |
| POST | `/auth/otp/verify` | Verifica código → `{ accessToken, refreshToken, isNewUser }` |
| POST | `/auth/refresh` | Rotaciona o par de tokens |
| POST | `/auth/logout` | Revoga os refresh tokens do usuário |

Usuário e PINs:

| Método | Rota | Descrição |
|---|---|---|
| GET/PATCH/DELETE | `/users/me` | Ver, renomear ou **excluir** a conta (apaga tudo) |
| PUT | `/pins` | Define PIN normal + PIN de coação (hashes no servidor) |
| POST | `/pins/validate` | Valida um PIN → `{ ok }` **idêntico** para os dois PINs |

Configurações:

| Método | Rota | Descrição |
|---|---|---|
| PUT | `/consents` | Salva consentimentos |
| GET/POST | `/personas` | Lista/cria persona (máx. 5) |
| PATCH/DELETE | `/personas/:id` | Edita/remove persona |
| POST | `/personas/:id/main-contact` | Marca como contato principal |
| GET/POST/DELETE | `/trigger-phrases` | Palavras-gatilho (máx. 10, únicas normalizadas) |
| PUT | `/coded-answers` | Frases "estou bem" / "preciso de ajuda" |
| GET/POST/PATCH/DELETE | `/emergency-contacts` | Contatos de emergência (máx. 5) |
| GET | `/settings/summary` | Resumo de todas as configurações |
| POST | `/onboarding/complete` | Conclui o onboarding (valida mínimos) |

## 7. Testando a API com curl

```bash
# 1. Pedir código (olhe o console da API para ver o código)
curl -X POST http://localhost:3000/auth/otp/request \
  -H 'Content-Type: application/json' -d '{"phone":"+5511999998888"}'

# 2. Verificar (troque 000000 pelo código do console)
curl -X POST http://localhost:3000/auth/otp/verify \
  -H 'Content-Type: application/json' \
  -d '{"phone":"+5511999998888","code":"000000","name":"Maria"}'

# 3. Usar o accessToken nas chamadas seguintes, ex.:
curl -X PUT http://localhost:3000/pins \
  -H "Authorization: Bearer SEU_TOKEN" -H 'Content-Type: application/json' \
  -d '{"pinNormal":"1234","pinCoacao":"9876"}'

# Os dois PINs retornam exatamente {"ok":true}; o de coação só gera o
# evento DURESS_PIN_USED no banco (visível via `npm run db:studio`).
```

## 8. Estrutura

```
apps/
  api/          NestJS + Prisma (PostgreSQL)
    prisma/     schema + migrations versionadas
    src/
      auth/     OTP, tokens, refresh, logout
      pins/     definição e validação de PIN (resposta idêntica, lockout)
      settings/ consentimentos, personas, gatilhos, códigos, contatos
      users/    perfil e exclusão de conta
      sms/      adapter de SMS (console em dev, Twilio disponível)
      common/   Prisma, eventos, guarda de auth
  mobile/       Expo + Expo Router
    src/app/    rotas (login, onboarding/*, (main)/*)
    src/components/  kit de UI + editores reutilizáveis
    src/lib/    cliente de API, sessão segura, hooks
packages/
  shared/       enums do glossário, níveis de risco, validações, DTOs
```

## 9. Regras implementadas (Mensagem 1)

- PINs guardados **somente como hash** (bcrypt) — nunca em texto.
- `POST /pins/validate` retorna `{ "ok": true }` para PIN normal **e** de
  coação — resposta e tempo iguais (a comparação roda contra os dois hashes
  sempre). PIN de coação gera evento interno `DURESS_PIN_USED`.
- Bloqueio temporário (429) após 5 tentativas erradas de PIN.
- Palavras-gatilho são normalizadas (minúsculas, sem acento) e únicas por usuário.
- Excluir a conta apaga usuário + todos os dados relacionados (cascade +
  limpeza de dados pré-cadastro por telefone) — exigência LGPD.
- Chaves e segredos só em variáveis de ambiente (ver `.env.example`).
