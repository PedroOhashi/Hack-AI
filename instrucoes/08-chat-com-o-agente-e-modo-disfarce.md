# Etapa 8/11 — Chat com o agente e modo disfarce

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal. Um agente de IA em segundo plano aprende a rotina do usuário a partir dos apps que ele conectou e reage em cascata (notificação → ligação da IA → contatos e emergência) a mudanças bruscas. O app tem um mapa colaborativo estilo Waze (crimes, assaltos, acidentes e áreas escuras reportados pela comunidade), notícias por bairro e uma aba de amigos.
>
> **Módulos do app (para referência):** onboarding · Início · Mapa colaborativo + comunidade + notícias · Agente · Cascata · **Chat com o agente** · Amigos ("Estamos juntos") · Perfil. Barra inferior: Início, Mapa, **Chat (central)**, Amigos, Perfil.
>
> **Já foi feito:** Etapas 1 a 7 (base, onboarding com a configuração do modo disfarce, Início, Rede/mapa colaborativo, Notícias, Agente e cascata).
>
> **Esta etapa:** construir o **chat com o agente** (`/chat`) e o **modo disfarce** (`/chat/disfarce`). O chat tem duas funções:
> 1. **Assistente de segurança**: o usuário pergunta, por texto ou voz, sobre a criminalidade de um lugar, rotas seguras, alertas próximos etc. **O chat só responde sobre segurança** e recusa com gentileza qualquer outro assunto.
> 2. **Modo disfarce**: se, pelo áudio, o agente perceber que o usuário **não está falando com o chat, e sim fingindo falar com a mãe** (ex.: "Oi, mãe, tô chegando…"), ele entende que a pessoa pode estar em perigo e sem poder falar abertamente. Então **passa a responder com voz feminina, se passando pela mãe**, para disfarçar, enquanto aciona a segurança em silêncio.
>
> **Nesta fase não usamos um modelo de IA real** (para não ter custo). As respostas são **simuladas** com regras e dados mockados, mas a experiência deve parecer real. Deixe o código preparado para trocar por um modelo de linguagem depois (ver seção 7).

---

## 1. Tela do chat (`/chat`)

### 1.1 Layout
- **Cabeçalho**: avatar do Guardião (escudo com sparkle), nome "Guardião", subtítulo "Assistente de segurança · online" e, à direita, um ícone de informação que abre "O que posso responder?".
- **Mensagem de boas-vindas** (primeira vez):
  > "Oi, Ana! Sou o Guardião. Posso te contar como está a segurança de um lugar, sugerir rotas mais seguras e mostrar alertas perto de você. Sobre o que quer saber?"
- **Sugestões rápidas** (chips clicáveis, acima do campo de texto):
  - "Como está a segurança no Pina agora?"
  - "Rota mais segura para casa"
  - "Tem alerta perto de mim?"
  - "Quais ruas escuras devo evitar?"
  - "É seguro ir a pé até a academia às 21h?"
- **Área de mensagens**: balões do usuário à direita (`primary`, texto branco) e do Guardião à esquerda (`surface`, com borda suave). Indicador "digitando…" com três pontinhos antes de cada resposta (600 a 1.200 ms).
- **Campo de entrada**: texto + botão de **microfone** (segurar para falar, ou tocar para modo conversa por voz) + enviar.
- **Botão de modo voz** (ícone de onda sonora): abre uma tela de conversa por voz, com um grande círculo animado que reage ao som, transcrição ao vivo e respostas faladas pela IA (`speechSynthesis`, pt-BR).

### 1.2 Respostas ricas (cards dentro do chat)
As respostas do Guardião podem trazer, além do texto:
- **Card de bairro**: nome, `RiskIndicator`, índice, tendência e horários de risco, com o botão "Ver no mapa".
- **Mini-mapa** com alertas ativos (ícones estilo Waze) ou com as rotas comparadas.
- **Card de rota segura**: "Mais segura: 22 min, evita 2 trechos escuros", com o botão "Iniciar trajeto" (→ `/rede/rota-segura`).
- **Lista de alertas próximos**, com distância e tempo.
- **Botões de ação**: "Compartilhar localização com amigos", "Avisar o agente que vou sair da rotina", "Ligar para 190" (simulado).

### 1.3 O que o chat responde (escopo permitido)
Implemente as intenções abaixo com reconhecimento por palavras-chave e nomes de bairros (dados em `chat-respostas.json` + dados reais do app):

| Intenção | Exemplos de pergunta | Resposta usa |
|---|---|---|
| Segurança de um lugar | "Como tá o Pina?", "Boa Viagem é perigoso à noite?" | `bairros.json`, `ocorrencias.json`, notícias |
| Alertas próximos | "Tem alerta perto de mim?", "Aconteceu algo aqui perto?" | alertas ativos do mapa colaborativo |
| Rota segura | "Melhor caminho pra casa", "Qual rota evita áreas escuras?" | `rotas.json`, `areas-escuras.json` |
| Ruas escuras | "Quais ruas estão sem luz?" | `areas-escuras.json` |
| Avaliar um plano | "É seguro ir a pé até a academia às 21h?" | rotina + alertas + horário |
| Notícias | "Últimas notícias de Casa Forte" | `noticias.json` |
| Amigos | "Onde está o Lucas?", "Algum amigo perto?" | `amigos.json` (respeitando o compartilhamento) |
| Rotina e agente | "O que você sabe da minha rotina?", "Pausa o agente por 1h" | store do agente |
| Reportar pelo chat | "Quero avisar que tem um poste apagado aqui" | abre o reporte rápido já preenchido |
| Dicas de segurança | "Dicas para voltar sozinha à noite" | respostas prontas |
| Ajuda urgente | "Socorro", "Estou com medo", "Tem alguém me seguindo" | **inicia o protocolo de ajuda** (seção 1.5) |
| Como usar o app | "Como funciona o Estamos juntos?" | textos de ajuda |

As respostas devem citar dados concretos: "Nos últimos 7 dias, o Pina teve 6 alertas: 3 furtos de celular perto da orla, 2 trechos escuros na Rua X e 1 acidente. O horário mais arriscado tem sido entre 19h e 23h. Se for à noite, prefira a Av. Herculano Bandeira, que tem mais movimento."

### 1.4 Fora do escopo: o chat NÃO responde
Qualquer assunto que não seja segurança (receitas, futebol, tarefas da escola, programação, piadas, política, conselhos gerais etc.) recebe uma recusa gentil e um redirecionamento:
> "Sou focado só em segurança, então não consigo ajudar com isso. 😊 Mas posso te contar como está a região onde você está agora ou sugerir uma rota segura. Quer?"

Regras:
- Se não for possível identificar a intenção, responder com essa recusa + 3 sugestões de perguntas válidas.
- Recusar também pedidos que usem o app para vigiar alguém sem consentimento ("me mostra onde a minha ex está"): "Só consigo mostrar a localização de amigos que aceitaram compartilhar com você."
- Crie uma lista de exemplos fora do escopo para testar (no mínimo 15) e garanta que todos recebam a recusa.

### 1.5 Protocolo de ajuda urgente (dentro do chat)
Se o usuário escrever ou falar algo como "socorro", "estou em perigo", "tem alguém me seguindo":
- Resposta imediata e calma: "Estou aqui com você. Vou ajudar agora."
- Botões grandes: **"Acionar meus contatos"** (→ cascata, Etapa 3), **"Ligar para 190"** (simulado), **"Compartilhar localização com amigos"**, e uma dica rápida ("Vá para um local movimentado e iluminado, se puder. O mais próximo é a Farmácia X, a 120 m", com um mini-mapa).
- Se não houver interação em 30 s (5 s na demo), iniciar a cascata automaticamente na Etapa 1.

---

## 2. Modo disfarce (`/chat/disfarce`) ⭐

### 2.1 A ideia
Em uma situação de risco, a pessoa nem sempre pode pedir ajuda abertamente (ex.: está sendo seguida, com alguém ameaçador por perto, num carro de aplicativo suspeito). Ela pode **fingir que está ligando para a mãe**. O Guardião percebe isso e **entra no papel da mãe**: responde com **voz feminina**, de forma natural, para que quem estiver por perto acredite que é uma ligação comum. Enquanto isso, **em silêncio**, compartilha a localização e aciona a segurança.

A persona (mãe, pai, irmã, amiga, parceiro), o nome pelo qual o usuário chama essa pessoa, a voz e a frase de socorro disfarçada foram configurados no onboarding (`configDisfarce`).

### 2.2 Como o modo disfarce é ativado
1. **Detecção automática pelo áudio** (principal): no modo voz do chat, se a primeira fala do usuário for dirigida à persona configurada, e não ao Guardião, ativar o disfarce. Exemplos de gatilho:
   - "Oi, mãe…", "Alô, mainha?", "Mãe, tá me ouvindo?", "Oi, Dona Fátima" (nome configurado).
   - Regra simulada: a transcrição começa com uma saudação + o nome/apelido da persona, ou contém o apelido nos primeiros 3 segundos, e não contém "Guardião".
2. **Atalho manual**: na tela do chat, segurar o avatar do Guardião por 2 segundos, ou tocar 3 vezes seguidas no botão de microfone.
3. **Atalho externo** (só documentar): botão de volume ou atalho na tela de bloqueio na versão real.

Na demo, mostrar no painel do apresentador a detecção acontecendo: "🎙️ Transcrição: 'Oi, mãe, tô saindo daqui agora' → Gatilho detectado: apelido 'mãe' no início · não citou 'Guardião' → **Modo disfarce ativado**".

### 2.3 Visual durante o disfarce
- A tela **deixa de parecer o Guardião** e vira uma **chamada telefônica comum**, no estilo nativo do celular:
  - Nome **"Mãe ❤️"** (o apelido configurado), foto genérica, cronômetro da chamada e botões de mudo, viva-voz, teclado e encerrar.
  - **Nenhuma** marca, cor ou texto do Guardião visível.
- Um **indicador secreto** e discreto, que só o usuário conhece: por exemplo, o ponto do cronômetro pisca em verde quando os contatos já foram avisados. Explicar isso no onboarding e na Ajuda.

### 2.4 Como a "mãe" conversa
- **Voz**: `speechSynthesis` em pt-BR, escolhendo uma **voz feminina** disponível no navegador (procurar nomes como "Luciana", "Francisca", "female", ou usar a primeira voz pt-BR com o `pitch` ajustado para 1,1–1,2 se não houver voz feminina). Para persona masculina, uma voz masculina.
- **Tom**: natural, carinhoso e cotidiano, com pausas entre as frases. Não pode soar como robô nem como assistente.
- **Roteiro adaptativo** (simulado com regras), que busca informações sem levantar suspeita:
  - Abertura: "Oi, filha! Tudo bem? Tava esperando você ligar."
  - Perguntas de sim/não, para a pessoa responder sem se expor:
    - "Você tá voltando pra casa agora?"
    - "Quer que eu vá te buscar?" → se responder "sim" = **pedido de ajuda** → acionar contatos em silêncio.
    - "Tá com alguém aí?"
    - "Me manda sua localização que eu te encontro no caminho, tá?" (a localização já está sendo compartilhada em segundo plano)
  - Frases que criam proteção social para quem estiver ouvindo: "Seu pai já tá saindo de carro pra te encontrar, chega em 5 minutinhos." / "Fica na linha comigo até chegar, tá bom?"
  - Se o usuário disser a **frase de socorro disfarçada** (ex.: "Esqueci a chave do portão"): a "mãe" responde normalmente ("Ah, sem problema, eu deixo aberto pra você") e, **em segundo plano**, a cascata vai direto para a **Etapa 3 em modo silencioso**.
  - Se o usuário disser "tá tudo bem, mãe, era só pra avisar que cheguei": a "mãe" se despede ("Que bom, filha! Beijo, te amo.") e o disfarce termina sem alerta, apenas registrado no histórico.
- O usuário pode responder por voz ou, se não puder falar, **por toques**: tocar 1 vez no teclado da chamada = "sim", 2 vezes = "não" (explicar isso no onboarding).

### 2.5 O que acontece em segundo plano (desde o início do disfarce)
- Localização em tempo real compartilhada com os contatos de segurança, já no primeiro segundo.
- O agente classifica a situação como **"possível risco"** e eleva a pontuação.
- Gravação de áudio ambiente (simulada, se habilitada).
- Gatilhos de escalada para a **Etapa 3 em modo silencioso**: resposta "sim" para "Quer que eu vá te buscar?", frase de socorro, chamada encerrada de forma abrupta sem a despedida combinada, ou mais de 3 minutos sem resposta.
- Mensagem enviada aos contatos: "🛡️ Alerta silencioso do Guardião: a Ana ativou o modo disfarce e pode estar em perigo. Não ligue para ela. Localização em tempo real: [link]".
- Amigos próximos (Etapa 9) também podem ser avisados.

### 2.6 Painel do apresentador (modo demonstração)
- Mostra a transcrição, a intenção detectada, o estado (disfarce ativo / pedido de ajuda / resolvido) e o que está sendo feito em segundo plano.
- Botões para simular falas do usuário caso o reconhecimento de voz não funcione no navegador: "Oi, mãe", "Sim", "Não", "Esqueci a chave do portão", "Tá tudo bem, cheguei", "Encerrar chamada de repente".
- Cenários prontos: **"Voltando sozinha à noite"** e **"Carro de aplicativo suspeito"**.

---

## 3. Histórico e privacidade do chat
- As conversas ficam salvas só no aparelho (`conversaChat` no store), com a opção "Apagar conversa".
- Sessões de disfarce aparecem no histórico do Agente como "Modo disfarce · 21:40 · resolvido" ou "acionou contatos". **Elas não aparecem no histórico visível do chat**, para não denunciar o recurso caso alguém pegue o celular.

## 4. Estados e erros
- Navegador sem reconhecimento de voz: mostrar o campo de texto e os botões de fala simulada; avisar uma vez "Seu navegador não suporta reconhecimento de voz; use o texto".
- Sem voz feminina disponível: usar a voz pt-BR padrão com o pitch ajustado e avisar no painel da demo.

## 5. Critérios de aceite
- [ ] Chat com boas-vindas, sugestões, indicador "digitando", respostas com cards (bairro, mini-mapa, rota, alertas).
- [ ] Todas as intenções da tabela 1.3 respondendo com dados do app.
- [ ] Recusa gentil para assuntos fora de segurança, testada com 15 ou mais exemplos.
- [ ] Protocolo de ajuda urgente com início automático da cascata.
- [ ] Modo voz com transcrição e respostas faladas.
- [ ] Modo disfarce ativado pela detecção no áudio (e pelos atalhos), com tela de chamada comum, voz feminina, roteiro adaptativo, respostas por toque e frase de socorro.
- [ ] Ações silenciosas em segundo plano e escalada para a Etapa 3 silenciosa.
- [ ] Sessões de disfarce ocultas no histórico do chat e registradas no histórico do Agente.
- [ ] Painel do apresentador com falas simuladas e cenários.
- [ ] GIF ou vídeo do chat e do modo disfarce em `docs/telas/chat/`.

## 6. Observação sobre o modo disfarce
O disfarce só funciona se for discreto. Revise com cuidado para que, **durante a chamada falsa, nada na tela, no som ou nas notificações** revele o Guardião (por exemplo, as notificações dos contatos não podem aparecer na tela do usuário).

## 7. Preparar para IA real no futuro
Separe a lógica em um serviço `services/chatEngine.ts` com a interface `responder(mensagem, contexto) => Resposta`. Hoje a implementação é por regras; depois, poderá chamar um modelo de linguagem com um **prompt de sistema** que limite o escopo à segurança. Escreva esse prompt de sistema sugerido em `docs/prompt-sistema-chat.md`, com: escopo permitido, recusa padrão, protocolo de urgência e as regras da persona de disfarce.
