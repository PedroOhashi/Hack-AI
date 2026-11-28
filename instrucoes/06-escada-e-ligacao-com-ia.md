# MENSAGEM 6 — Escada de verificação, áudio de voz e ligação com IA

> Devin, esta é a etapa de voz. Ela é disparada quando um incidente chega ao nível 1
> (Mensagem 3). Vou te passar a documentação da nossa **API de voz** (TTS, STT e conversa
> por voz em tempo real) junto com esta mensagem.

---

## 1. Objetivo

Quando algo parece errado, o app tenta falar com o usuário de forma cada vez mais direta,
mas **sempre disfarçada**, até ter certeza de que está tudo bem ou acionar ajuda.

## 2. A escada de verificação

Rodar **no servidor** (jobs agendados na fila), para funcionar mesmo que o app esteja
fechado. Tempos configuráveis pelo usuário (padrões abaixo).

| Etapa | Quando | O que acontece |
|---|---|---|
| 1. Notificação | Imediatamente ao abrir o incidente nível 1 | Push discreto |
| 2. Áudio de voz | Se não houver resposta em **5 min** | Mensagem de voz da persona no chat disfarçado |
| 3. Ligação com IA | Se não houver resposta em mais **5 min** | Ligação simulada do contato principal |
| 4. Escalar | Se não atender/não responder a ligação (até 2 tentativas, com 2 min entre elas) | Sinal `SEM_RESPOSTA` → motor de risco sobe para nível 2 |

Regras:
- Se o nível subir para 3 em qualquer momento, a escada continua (para manter contato e
  coletar informação), mas o alerta já foi disparado pela Mensagem 4.
- Uma resposta que indica "estou bem" (botão, `CODIGO_OK` ou conversa) **pausa** a escada.
  O incidente só encerra com o PIN normal.
- Uma resposta que indica perigo (gatilho, código de ajuda, sinais na conversa) vira sinal
  para o motor de risco.
- Respeitar um horário de "não perturbe" configurável, **exceto** em níveis 2 e 3.

### 2.1 Etapa 1 — Notificação
- Texto que não revela nada, parecendo mensagem da persona ou de um app comum.
  Ex.: "Ju: tudo certo por aí?"
- Ações rápidas na própria notificação: "Tudo bem" / "Me liga".
  - "Tudo bem" → pede PIN ao abrir; PIN normal pausa a escada; PIN de coação dispara
    nível 3 em silêncio.
  - "Me liga" → pula direto para a etapa 3.

### 2.2 Etapa 2 — Áudio de voz
- Gerar um texto curto e natural com o LLM, no estilo da persona (ex.: "Oi, filha, cadê
  você? Me responde quando puder").
- Converter em áudio com a **API de voz (TTS)** usando a voz configurada para a persona.
- Entregar como mensagem de áudio no chat disfarçado + notificação "Mãe enviou um áudio".
- Se o usuário responder por texto ou áudio, a resposta passa pela análise da Mensagem 2.

### 2.3 Etapa 3 — Ligação com IA
**Tela de chamada recebida:**
- Usar CallKit (iOS) e ConnectionService (Android), por exemplo com
  `react-native-callkeep`, para mostrar uma tela de chamada nativa com o nome do contato
  principal. No iOS, usar push VoIP (PushKit) para acordar o app.
- Se não for possível em algum aparelho, usar uma tela de chamada em tela cheia dentro do
  app, o mais realista possível (toque, vibração, botões atender/recusar).
- Documentar as limitações de cada plataforma.

**Conversa por voz em tempo real:**
- Streaming de áudio por WebSocket entre app e backend; backend conectado à API de voz.
- Latência baixa é essencial para parecer uma pessoa real (meta: resposta em até ~1,5 s).
  Usar respostas curtas e frases de preenchimento naturais ("hum", "então…") se precisar.
- Prompt de sistema da persona (mesmas regras do chat — nunca sair do personagem, nunca
  dizer que é IA, nunca usar palavras de segurança) com um **roteiro de perguntas
  discretas**, adaptado à relação da persona:
  1. Está bem? → "Oi! Tudo bem com você?"
  2. Onde está? → "Você tá onde? Já saiu de [lugar frequente]?"
  3. Está sozinho(a)? → "Tá com alguém aí?"
  4. Pode falar? → "Tá podendo falar agora ou tá ocupada?"
  5. Código combinado (se existir) → pergunta que permite responder com a frase de
     "estou bem" ou "preciso de ajuda".
  6. Oferta de ajuda disfarçada → "Quer que eu passe aí te buscar?"
- A IA deve **entender respostas curtas, hesitantes ou estranhas** como possíveis sinais
  (ex.: "não posso falar agora", "tá tudo ótimo" dito de forma seca, silêncio longo,
  voz de outra pessoa ao fundo).
- Transcrever a conversa (STT) e mandar trechos para a **chamada de análise** da
  Mensagem 2 durante a ligação (não só no final), gerando sinais para o motor de risco.
- Palavras-gatilho ditas em voz também precisam ser detectadas (sobre a transcrição).
- Se o risco subir para 3 durante a ligação, a IA **continua no personagem**, tenta manter
  a pessoa na linha e, se fizer sentido, sugere discretamente ir para um lugar público.
- Duração máxima configurável (ex.: 5 min). A IA encerra de forma natural.

**Ligação telefônica real (opcional, deixar preparado):**
- Interface `TelephonyProvider` para, no futuro, fazer uma ligação real para o número do
  usuário via Twilio ou similar, com a IA do outro lado. Não implementar agora, só a
  interface.

## 3. Voz das personas — regra importante
- Usar **vozes sintéticas genéricas** escolhidas pelo usuário (gênero, faixa de idade,
  sotaque se a API permitir).
- **Clonar a voz de uma pessoa real só com consentimento gravado dessa pessoa.** Se
  implementarmos isso no futuro, deve ser um fluxo separado, em que a própria pessoa
  grava a autorização. Nesta etapa, **não** implementar clonagem.

## 4. Tabelas sugeridas
- `verification_ladders`: id, incident_id, etapa_atual, status (RODANDO | PAUSADA |
  CONCLUIDA), proxima_acao_em.
- `ladder_steps`: id, ladder_id, etapa, enviado_em, respondido_em, resposta.
- `calls`: id, incident_id, persona_id, iniciada_em, atendida (bool), duracao,
  transcricao (criptografada).

## 5. Critérios de aceite
- [ ] Forçando um incidente nível 1, recebo a notificação; sem resposta, recebo o áudio;
      sem resposta, recebo a ligação, com os tempos configurados.
- [ ] Tudo funciona com o app fechado.
- [ ] O áudio soa natural e no estilo da persona.
- [ ] Na ligação, a IA conversa em tempo real, faz as perguntas discretas e nunca sai do
      personagem.
- [ ] Falar uma palavra-gatilho durante a ligação eleva o incidente para nível 3, sem
      mudar o tom da IA.
- [ ] Não atender a ligação duas vezes gera `SEM_RESPOSTA` e o incidente vai para nível 2.
- [ ] Responder "tudo bem" + PIN normal pausa a escada; com PIN de coação, nível 3.
- [ ] Testes para a máquina de estados da escada.
