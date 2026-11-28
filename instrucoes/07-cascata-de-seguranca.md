# Etapa 7/11 — Simulação da cascata de segurança (notificação → ligação da IA → emergência)

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal. Um agente de IA em segundo plano aprende a rotina do usuário a partir dos apps que ele conectou (localização, WhatsApp, Uber, Waze, Google Maps, Agenda etc.). Quando detecta uma **mudança brusca de rota ou de rotina**, o agente é **reativo** e age em **cascata**:
> 1. Envia uma **notificação** perguntando se está tudo bem.
> 2. Sem resposta, a **IA liga** para o usuário por áudio.
> 3. Sem resposta de novo, **aciona os contatos de segurança e os serviços de emergência** cadastrados.
>
> **Módulos do app (para referência):** onboarding com conexão de apps · Início · Mapa colaborativo estilo Waze (crimes, assaltos, acidentes e áreas escuras reportados pela comunidade) + feed da comunidade + notícias por bairro · Agente (rotina aprendida) · Cascata de segurança · Chat com o agente (só sobre segurança, com modo disfarce em que a IA finge ser a mãe com voz feminina) · Amigos (localização de amigos e "Estamos juntos") · Perfil. A barra inferior tem: Início, Mapa, Chat (central), Amigos, Perfil.
>
> **Já foi feito:** Etapas 1 a 6 (base, onboarding, Início, Rede, Notícias, Agente e "Como funciona").
>
> **Esta etapa:** construir a **simulação interativa e completa da cascata** (rota `/cascata`). É a **peça central da demonstração** do projeto e precisa ser convincente, fluida e emocionalmente cuidadosa: tom calmo, nunca assustador, até a etapa final.
>
> **Nada é real:** nenhuma notificação, ligação ou mensagem de verdade é enviada. Tudo é simulado na interface.

---

## 1. Como a simulação é iniciada

| Origem | Comportamento |
|---|---|
| Botão "🎬 Simular desvio de rotina" (Início) | começa no **Passo 0** |
| Botão "Ver simulação" (Como funciona) | começa no **Passo 0** |
| Botão de pânico (Início) | `/cascata?inicio=etapa3`: pula direto para a **Etapa 3** |
| Botão "Preciso de ajuda" na notificação | pula para a **Etapa 3** |
| Frase de socorro disfarçada no chat (Etapa 8) | **Etapa 3 em modo silencioso** (como a palavra de coação) |
| Amigo saiu do raio do "Estamos juntos" e não respondeu (Etapa 9) | começa na **Etapa 1** para essa pessoa |

### Velocidade da demonstração
- Os tempos reais configurados no onboarding (ex.: 2 min, 3 min) são **convertidos em segundos** para a demo (1 min = 5 s).
- Mostrar um selo discreto no topo: "🎬 Modo demonstração · tempos acelerados", com um controle de velocidade (1x, 2x) e um botão "Encerrar simulação".

---

## 2. Passo 0 — Detecção do desvio
- Volta para a tela Início (ou usa uma tela de fundo que imita o celular bloqueado/home).
- O card de status muda suavemente para **"Algo diferente na sua rotina"**.
- Um **painel explicativo lateral/inferior** (só na demo) mostra o que o agente "viu", com os sinais acendendo um a um:
  - 📍 "Rota diferente: você está 2,4 km fora do trajeto trabalho → casa" (fonte: Localização / Waze)
  - 🕘 "Horário: 21:40, normalmente você já está em casa às 20h" (fonte: rotina aprendida)
  - 📅 "Sem compromisso na agenda para este horário" (fonte: Google Agenda)
  - ⚠️ "Área com 4 relatos de assalto nos últimos 7 dias" (fonte: Rede Guardião)
- **Medidor de pontuação de risco** subindo de 0 a 78 e cruzando a linha do limite ("Limite: 60 · sensibilidade Equilibrada").
- Texto: "Pontuação acima do limite. Iniciando verificação."
- Avança automaticamente para a Etapa 1.

## 3. Etapa 1 — 🔔 Notificação
- Uma **notificação push simulada** desliza do topo, no estilo do sistema:
  - Ícone do Guardião · "agora"
  - **"Está tudo bem, Ana?"**
  - "Notamos uma mudança na sua rota de volta para casa."
  - Ações: **"Estou bem"** | **"Preciso de ajuda"**
- Paralelamente, a notificação também é "enviada" pelo **WhatsApp** (mostrar um balão simulado no painel da demo: "Mensagem do Guardião no seu WhatsApp").
- **Contador regressivo** visível (ex.: anel de progresso com "Ligando em 0:10").
- **Indicador da cascata** fixo no topo da tela, com 3 bolinhas (🔔 📞 🚨), destacando a etapa atual. Ele aparece em todas as etapas.
- Resultados:
  - "Estou bem": abre uma confirmação rápida ("Tudo certo? Quer avisar o agente que isso é normal?" com as opções "Sim, é normal" | "Só desta vez") → **Tela de encerramento (seção 6)**.
  - "Preciso de ajuda" → **Etapa 3**.
  - Sem resposta até o fim do tempo → **Etapa 2**.
- Na demo, botões no painel lateral para o apresentador: **"Simular: usuário não responde"** e **"Simular: usuário responde"**.

## 4. Etapa 2 — 📞 Ligação da IA
### 4.1 Chamada recebida
- Tela cheia simulando uma **chamada recebida**, no estilo nativo:
  - Avatar do Guardião (escudo), nome **"Guardião"**, subtítulo "Ligação de segurança".
  - Botões: **Atender** (verde) e **Recusar** (vermelho).
  - Toque de chamada (som curto e suave, com ícone para silenciar) e vibração, se suportado.
- Recusar conta como "não respondeu" na primeira tentativa. Se `tentarDuasVezes` estiver ativo, liga de novo após 5 s; depois disso, vai para a Etapa 3.

### 4.2 Chamada em andamento
- Tela de chamada com o cronômetro da ligação, **animação de onda de áudio** enquanto a IA "fala" e botões (mudo, viva-voz, encerrar).
- **Voz da IA**: use a **Web Speech API** (`speechSynthesis`, voz pt-BR) para falar de verdade no navegador, com **transcrição ao vivo** na tela:
  > "Oi, Ana. Aqui é o Guardião. Percebi que você saiu da sua rota habitual e queria saber se está tudo bem. Pode me dizer sua palavra de segurança?"
- **Resposta do usuário**:
  - Botão de microfone: tentar reconhecimento de voz (`SpeechRecognition`, pt-BR) quando o navegador suportar.
  - Alternativa sempre visível: campo **"Digitar palavra de segurança"**.
- Lógica:
  - **Palavra de segurança correta** → IA: "Obrigado, Ana. Fico tranquilo. Se precisar, estou aqui." → **Tela de encerramento**.
  - **Palavra de coação** → IA responde **exatamente igual** à palavra correta e a tela parece encerrar normalmente. **Em segundo plano**, a Etapa 3 é acionada em **modo silencioso** (ver 5.3). No painel da demo, mostrar: "🔒 Palavra de coação detectada: alerta silencioso ativado".
  - **Palavra errada** → IA: "Não entendi. Pode repetir?" (1 nova tentativa). Errou de novo → Etapa 3.
  - **Silêncio** até o tempo acabar → IA: "Não consegui ouvir você. Vou avisar seus contatos de segurança agora." → Etapa 3.
  - **Usuário diz "socorro" ou "ajuda"** (ou toca em "Preciso de ajuda") → Etapa 3 imediatamente.

## 5. Etapa 3 — 🚨 Acionamento de segurança
### 5.1 Tela de alerta ativo
A partir daqui, usar a cor `danger`, mas mantendo uma interface limpa e organizada, que passa controle e não pânico.
- Título: **"Alerta ativado. Estamos com você."**
- **Mapa** com a localização atual (ponto pulsante) e o rastro do trajeto recente.
- **Checklist animado**, com cada item aparecendo em sequência (1 a 2 s cada):
  1. ✓ "Localização em tempo real ativada"
  2. ✓ "Mensagem enviada para **Maria (mãe)** via WhatsApp"
  3. ✓ "Mensagem enviada para **João (parceiro)** via SMS"
  4. ✓ "Ligando para Maria…" → "Maria visualizou"
  4b. ✓ "Avisando **amigos próximos**: Lucas está a 600 m de você" (amigos da aba Amigos que compartilham localização e estão a até 2 km, ou que estão na mesma sessão "Estamos juntos")
  5. ✓ "Gravação de áudio ambiente iniciada" (só se ativado na configuração; simulado)
  6. ⏳ "Aguardando confirmação dos contatos…"
  7. Se ninguém confirmar em X segundos e a emergência estiver habilitada: ✓ **"Acionando a Polícia (190)"**, com o texto "Enviamos sua localização e um resumo da situação".

### 5.2 Prévia da mensagem enviada aos contatos
Card expansível mostrando a mensagem simulada que os contatos recebem:
> 🛡️ **Alerta do Guardião**
> A Ana pode precisar de ajuda. Ela saiu da rotina habitual às 21:40 e não respondeu às nossas verificações.
> 📍 Localização em tempo real: [link]
> Última posição: Rua Exemplo, Pina, Recife
> Se você estiver com ela ou souber que está tudo bem, toque em "Ela está bem".

Mostrar também uma **prévia da tela do contato** (simulação lado a lado no painel da demo), com o mapa e os botões "Ela está bem" e "Liguei para a emergência".

### 5.3 Modo silencioso (palavra de coação)
- A tela do usuário mostra **apenas** a tela de encerramento normal ("Tudo certo").
- Os contatos recebem uma mensagem diferente: "⚠️ A Ana usou a palavra de coação. Ela pode estar sendo forçada a dizer que está bem. Não ligue para ela. Veja a localização: [link]".
- No painel da demo, mostrar o que acontece por trás.

### 5.4 Controles na tela de alerta
- **"Cancelar alerta: estou bem"**: pede a palavra de segurança (para evitar que alguém cancele no lugar do usuário). A palavra de coação aqui também mantém o alerta ativo em silêncio.
- **"Ligar para 190"** (simulado).
- **"Compartilhar com mais alguém"**.

## 6. Tela de encerramento
- Fundo `primary-soft`, ícone de check e texto **"Que bom que você está bem 💚"**.
- Resumo: "O alerta foi resolvido na etapa: Notificação/Ligação/Acionamento · duração 1 min 20 s".
- Se chegou à Etapa 3: "Avisamos seus contatos que você está bem" (checklist).
- Pergunta de aprendizado: **"Essa mudança de rotina era normal?"** Sim (o agente aprende) | Não.
- Botão "Voltar ao início".
- **Registrar o evento** no histórico do store (`alertas`), com motivo, etapa alcançada, tempo e resultado, para que apareça na aba Histórico do Agente.

## 7. Painel do apresentador (somente no modo demonstração)
Em telas largas, mostrar ao lado da moldura do celular (em telas pequenas, recolhido em um botão flutuante "🎬"):
- Linha do tempo da cascata com a etapa atual.
- Os sinais detectados e a pontuação de risco.
- Botões para controlar o cenário: "Usuário responde", "Usuário não responde", "Usar palavra correta", "Usar palavra de coação", "Errar palavra", "Contato confirma que está bem".
- Cenários prontos: **"Desvio de rota à noite"**, **"Viagem de Uber com desvio"**, **"Não chegou ao compromisso"**, **"Queda detectada pelo smartwatch"**. Cada um muda os sinais exibidos no Passo 0.
- Botão "Reiniciar simulação".

---

## Requisitos técnicos
- Implementar a cascata como uma **máquina de estados** explícita (pode ser um reducer ou a biblioteca XState):
  `NORMAL → DESVIO_DETECTADO → NOTIFICADO → LIGANDO → EM_LIGACAO → ACIONANDO → AGUARDANDO_CONTATOS → EMERGENCIA → RESOLVIDO`
  (e `ALERTA_SILENCIOSO` para a palavra de coação).
- Tempos lidos de `configCascata` no store e convertidos pela velocidade da demo.
- Funcionar mesmo sem suporte a voz no navegador (o campo de texto é sempre a alternativa).
- Nunca abrir links reais de ligação (`tel:`) nem enviar mensagens.

## Critérios de aceite
- [ ] Os 4 pontos de entrada funcionando (demo, como funciona, pânico, "preciso de ajuda").
- [ ] Passo 0 com sinais e pontuação de risco animados.
- [ ] Etapa 1 com notificação, WhatsApp simulado e contagem regressiva.
- [ ] Etapa 2 com chamada recebida, voz da IA (Web Speech API) com transcrição, entrada por voz ou texto e todos os desfechos.
- [ ] Palavra de coação gerando alerta silencioso.
- [ ] Etapa 3 com mapa, checklist animado, prévia da mensagem e prévia da tela do contato.
- [ ] Cancelamento protegido pela palavra de segurança.
- [ ] Evento registrado no histórico do Agente.
- [ ] Painel do apresentador com cenários e controles.
- [ ] Gravar um GIF ou vídeo curto do fluxo completo em `docs/telas/cascata/`.
