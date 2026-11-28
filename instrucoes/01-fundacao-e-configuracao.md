# MENSAGEM 1 — Fundação do projeto e configuração inicial

> Devin, vamos começar a implementação. Siga o glossário, os níveis de risco e a stack da
> Mensagem 0. Implemente **apenas** o que está nesta mensagem.

---

## 1. Objetivo

Criar a base do projeto (monorepo, backend, app, banco) e todo o fluxo de **cadastro e
configuração inicial**, que é onde o usuário define tudo o que as outras funcionalidades
vão usar: personas, contato principal, contatos de emergência, palavras-gatilho e PINs.

## 2. Escopo

### 2.1 Estrutura do projeto
- Monorepo: `apps/mobile` (Expo + TypeScript), `apps/api` (NestJS + TypeScript),
  `packages/shared` (tipos, enums e validações compartilhadas).
- Docker Compose para subir PostgreSQL + PostGIS e Redis localmente.
- Migrations do banco versionadas.
- Lint, formatação e um comando único para rodar testes.
- README com o passo a passo para rodar no Mac (instalar dependências, subir banco, rodar
  API, rodar app no celular/emulador).

### 2.2 Autenticação
- Cadastro e login por número de telefone com código OTP por SMS (via adapter de SMS; em
  desenvolvimento, logar o código no console).
- Sessão com token de acesso + refresh token, guardados no armazenamento seguro do
  aparelho (expo-secure-store).
- Logout e exclusão de conta (apaga todos os dados do usuário — exigência da LGPD).

### 2.3 Onboarding (configuração inicial) — telas em sequência
1. **Boas-vindas e explicação**: o que o app faz, de forma clara e honesta.
2. **Consentimentos** (cada um com explicação e opção separada):
   - localização em segundo plano;
   - notificações;
   - microfone (para voz);
   - gravação de evidências durante alertas (opcional).
   Salvar no banco quais consentimentos foram dados e quando.
3. **PIN normal**: 4 a 6 dígitos, digitado duas vezes.
4. **PIN de coação**: diferente do PIN normal, digitado duas vezes. Explicar claramente
   que ele parece desbloquear normalmente, mas dispara um alerta silencioso.
5. **Personas** (mínimo 1, máximo 5). Campos:
   - nome exibido (ex.: "Mãe", "Ju");
   - relação (mãe, pai, amiga, amigo, irmã, irmão, parceiro(a), colega, outro);
   - jeito de falar (texto livre curto, ex.: "fala com gírias, chama de 'filha'");
   - gênero da voz (para a etapa de voz);
   - foto opcional.
6. **Contato principal**: escolher qual persona fará as ligações simuladas.
7. **Palavras-gatilho** (mínimo 1, máximo 10): frases curtas que o usuário consegue falar
   ou escrever naturalmente numa conversa (ex.: "esqueci a chave do carro"). Mostrar
   exemplos e alertar para não usar palavras muito comuns (gera alarme falso).
8. **Códigos de sim/não combinados** (opcional): o usuário pode definir uma frase que
   significa "estou bem" e outra que significa "preciso de ajuda", para usar quando a IA
   perguntar algo. Ex.: "comprei pão" = estou bem; "esqueci o pão" = preciso de ajuda.
9. **Contatos de emergência** (0 a 5): nome + telefone (podem ser importados da agenda,
   com permissão). Eles recebem SMS de alerta.
10. **Resumo** de tudo antes de concluir.

Todas essas configurações devem ser editáveis depois numa tela de **Configurações**,
protegida pelo PIN normal.

### 2.4 Regras dos PINs
- Guardar no servidor apenas o **hash** (bcrypt ou argon2) dos dois PINs. Nunca em texto.
- O app valida o PIN chamando a API. A **resposta visível para o app deve ser idêntica**
  para PIN normal e PIN de coação (mesmo formato, mesmo tempo aproximado de resposta).
- Neste momento, apenas registre internamente quando o PIN de coação for usado (crie um
  evento `DURESS_PIN_USED`). O alerta em si será implementado na Mensagem 4.
- Bloqueio temporário após várias tentativas erradas.

## 3. Modelo de dados desta etapa (mínimo)

- `users`: id, telefone, nome, criado_em, excluído_em.
- `user_pins`: user_id, pin_normal_hash, pin_coacao_hash, atualizado_em.
- `consents`: user_id, tipo, concedido (bool), data.
- `personas`: id, user_id, nome_exibido, relacao, estilo_fala, genero_voz, foto_url,
  is_contato_principal.
- `trigger_phrases`: id, user_id, frase, frase_normalizada (sem acentos, minúsculas).
- `coded_answers`: user_id, frase_estou_bem, frase_preciso_ajuda.
- `emergency_contacts`: id, user_id, nome, telefone.
- `events`: id, user_id, tipo, payload (JSON), criado_em (log geral de eventos).

Pode ajustar nomes/campos, mas mantenha os conceitos do glossário.

## 4. Fora do escopo desta etapa
Chat, IA, localização, alertas, voz. Só a base e a configuração.

## 5. Critérios de aceite
- [ ] Consigo rodar o projeto do zero no Mac seguindo só o README.
- [ ] Consigo criar conta, fazer login e logout.
- [ ] Consigo completar o onboarding e ver tudo salvo no banco.
- [ ] Consigo editar todas as configurações depois, só após digitar o PIN normal.
- [ ] PIN normal e PIN de coação dão a mesma resposta visível; o de coação gera o evento
      `DURESS_PIN_USED` no banco.
- [ ] Os PINs estão salvos como hash.
- [ ] Excluir a conta apaga todos os dados do usuário.
- [ ] Testes automatizados para validação de PIN e de palavras-gatilho.
