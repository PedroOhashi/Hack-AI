# MENSAGEM 0 — Contexto geral do projeto (enviar primeiro)

> Devin, esta é a primeira de uma série de mensagens. Nesta mensagem eu explico o projeto
> inteiro, o vocabulário que vamos usar e as regras de trabalho. **Não escreva código ainda.**
> Ao final, quero apenas um plano (ver seção 7). As próximas mensagens vão detalhar cada etapa,
> uma por vez.

---

## 1. O problema

Pessoas em situação de risco (violência doméstica, sequestro, ameaça, assédio, perseguição)
muitas vezes não conseguem pedir ajuda abertamente porque o agressor está por perto,
olhando o celular delas ou ouvindo a conversa. Ligar para a polícia ou mandar uma mensagem
explícita pode piorar a situação. Por isso, muitas vezes o pedido de socorro simplesmente
não acontece.

## 2. A solução

Um aplicativo mobile (Android e iOS) que funciona como um **canal de socorro discreto**.
Para quem está observando, o usuário parece estar apenas conversando com um amigo, recebendo
uma ligação da mãe ou respondendo uma notificação comum. Por trás, uma IA:

1. percebe sinais de perigo (desvio de rota, falta de resposta, palavras-gatilho, contexto
   da conversa);
2. avalia o nível de risco;
3. aciona ajuda (rede de apoio, contatos de emergência e, no futuro, órgãos de segurança)
   enviando a localização exata do celular.

**Princípio mais importante do projeto:** nada na tela, nas notificações ou na fala da IA
pode revelar para um observador que o app é de segurança ou que um alerta foi disparado.

## 3. Funcionalidades (visão geral — cada uma terá uma mensagem própria)

| # | Funcionalidade | Resumo |
|---|---|---|
| A | Configuração inicial | Cadastro, contatos, personas, palavras-gatilho, PIN normal e PIN de coação |
| B | Chat disfarçado | App de mensagens que parece comum; o usuário "conversa com um amigo" que na verdade é a IA |
| C | Motor de risco | Avalia o nível de risco (0 a 3) a partir de vários sinais e decide quando escalar |
| D | Rede de apoio e alerta | Envia alerta com localização para amigos próximos e contatos de emergência |
| E | Rota habitual | Aprende as rotas do dia a dia e detecta desvios |
| F | Escada de verificação | Notificação → áudio de voz → ligação com IA → alerta |
| G | Ligação com IA | A IA liga fingindo ser um contato e faz perguntas discretas por voz |
| H | Segurança e discrição | Ícone disfarçado, PIN de coação, evidências, LGPD |

## 4. Glossário (use SEMPRE estes nomes no código, banco e documentação)

- **Usuário**: a pessoa protegida, dona da conta.
- **Persona**: um "contato falso" interpretado pela IA. Tem nome, apelido, relação
  (mãe, amiga, irmão…), jeito de falar e, opcionalmente, foto. Aparece no chat disfarçado e
  nas ligações simuladas. A IA **finge ser** a persona.
- **Contato principal**: a persona escolhida para fazer a ligação simulada na escada de
  verificação.
- **Membro da rede de apoio**: pessoa real de confiança que **também usa o app** e aceitou
  o convite do usuário. Recebe alertas por push com localização ao vivo.
- **Contato de emergência**: pessoa real que **pode não ter o app**. Recebe alerta por SMS
  com link de localização.
- **Palavra-gatilho**: palavra ou frase definida pelo usuário que, se dita ou escrita em
  qualquer canal, eleva o risco imediatamente, sem mudar o comportamento visível da IA.
- **PIN normal**: desbloqueia o app e cancela verificações/alertas de verdade.
- **PIN de coação**: parece funcionar igual ao PIN normal (a tela reage do mesmo jeito),
  mas dispara um alerta silencioso nível 3.
- **Sinal**: qualquer evento que pode indicar risco (desvio de rota, gatilho, falta de
  resposta, frase suspeita na conversa…).
- **Avaliação de risco**: resultado do motor de risco: nível 0–3 + sinais + justificativa.
- **Incidente**: um episódio de possível perigo, do primeiro sinal até ser encerrado.
  Todo alerta, escada de verificação e avaliação pertence a um incidente.
- **Escada de verificação**: sequência automática de tentativas de contato com o usuário
  (notificação → áudio → ligação → alerta).
- **Rota habitual**: trajeto + faixa de horário + dias da semana que o usuário costuma
  fazer.

## 5. Níveis de risco (padrão único para todo o projeto)

| Nível | Nome | Exemplo | Ação |
|---|---|---|---|
| 0 | Normal | Tudo dentro do esperado | Nenhuma |
| 1 | Atenção | Desvio de rota sem outros sinais | Inicia/continua a escada de verificação |
| 2 | Risco provável | Respostas evasivas, sinais de coação, sem resposta na escada | Alerta para a rede de apoio |
| 3 | Perigo iminente | Palavra-gatilho, PIN de coação, pedido codificado de socorro | Alerta para rede de apoio + contatos de emergência, localização ao vivo, gravação de evidência (se autorizada) |

Regra: **o nível de um incidente só sobe automaticamente**. Ele só desce ou é encerrado
quando o usuário digita o **PIN normal** (ou, no futuro, por decisão de um operador humano).

## 6. Stack e padrões técnicos

- **Mobile**: React Native + Expo (development build, não Expo Go — precisamos de
  localização em segundo plano, notificações e tela de chamada). TypeScript.
- **Backend**: Node.js + TypeScript (NestJS de preferência). API REST + WebSocket
  (para chat em tempo real, localização ao vivo e voz).
- **Banco**: PostgreSQL com extensão PostGIS (consultas por proximidade).
- **Fila/jobs**: algo como BullMQ + Redis (os tempos da escada de verificação e os
  reenvios precisam rodar no servidor, mesmo que o app seja fechado).
- **Push**: Firebase Cloud Messaging (Android) e APNs (iOS).
- **SMS / telefonia**: Twilio (ou similar) atrás de um adapter.
- **IA**: nós temos uma **API de texto (LLM)** e uma **API de voz (TTS, STT e conversa por
  voz)**. Crie interfaces genéricas, por exemplo `TextAIProvider` e `VoiceAIProvider`, e
  implemente um adapter para cada API. O resto do sistema só conhece as interfaces.
  Vou passar a documentação das APIs quando chegarmos nessas etapas.
- **Monorepo** com `apps/mobile`, `apps/api` e `packages/shared` (tipos compartilhados,
  incluindo os níveis de risco e as entidades do glossário).
- Chaves e segredos **sempre** em variáveis de ambiente. Arquivo `.env.example`
  documentado.
- README explicando, passo a passo, como rodar tudo localmente (parte da equipe está
  começando em programação, então seja bem explícito).

## 7. Como vamos trabalhar

1. **Agora**, responda apenas com:
   - arquitetura proposta (diagrama simples em texto: app, API, fila, banco, provedores);
   - modelo de dados inicial (tabelas e principais campos, usando o glossário);
   - lista de telas do app;
   - dúvidas que precisam de decisão nossa;
   - riscos técnicos que você enxerga (ex.: limitações do iOS em segundo plano).
2. Depois que aprovarmos o plano, vou mandar as etapas uma a uma (Mensagens 1 a 7).
   Implemente **somente** o escopo da mensagem atual.
3. Cada etapa = um ou mais PRs pequenos, com descrição do que foi feito e como testar.
4. Se algo estiver ambíguo, **pergunte antes** de decidir sozinho. Não invente
   funcionalidades fora do escopo.
5. Explique decisões em linguagem simples.
6. Escreva testes automatizados para regras de negócio (principalmente motor de risco e
   escada de verificação).
