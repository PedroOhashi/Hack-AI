# Etapa 6/11 — Tela do Agente (rotina aprendida) e "Como funciona"

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal. O coração do produto é um **agente de IA que roda em segundo plano**: o usuário conecta seus apps (WhatsApp, Uber, 99, Waze, Google Maps, Google Agenda, localização, smartwatch) e o agente usa esses dados para **aprender hábitos, compromissos e rotas**. Quando detecta uma **mudança brusca de rota ou rotina**, ele age em **cascata**: notificação → ligação da IA → contatos de segurança e emergência.
>
> **Módulos do app (para referência):** onboarding com conexão de apps · Início · Mapa colaborativo estilo Waze (crimes, assaltos, acidentes e áreas escuras reportados pela comunidade) + feed da comunidade + notícias por bairro · Agente (rotina aprendida) · Cascata de segurança · Chat com o agente (só sobre segurança, com modo disfarce em que a IA finge ser a mãe com voz feminina) · Amigos (localização de amigos e "Estamos juntos") · Perfil. A barra inferior tem: Início, Mapa, Chat (central), Amigos, Perfil.
>
> **Já foi feito:** Etapas 1 a 5 (base, onboarding com conexão de apps, Início, Rede, Notícias).
>
> **Esta etapa:** construir a tela **Agente** (`/agente`; não tem aba própria na barra inferior: é aberta pelo card de status do Início e pelo Perfil), que mostra **com transparência tudo o que o agente aprendeu** e de qual app veio cada informação, e a tela **"Como funciona"** (`/agente/como-funciona`), que explica o funcionamento do agente de forma visual. O agente continua **simulado**: tudo vem de `rotina.json`, `rotas.json`, `alertas.json` e do store.

---

## 1. Tela Agente (`/agente`)

### 1.1 Cabeçalho de status
- Ícone do agente (escudo com sparkle) com animação de "respiração" quando ativo.
- Status: **Ativo** / **Aprendendo (dia 3 de 7)** / **Pausado até 18:00**.
- Indicador **"Conhecimento sobre sua rotina: 78%"** (mesma lógica do onboarding).
- Linha: "Monitorando com dados de 5 apps · Última análise há 1 min".
- Botões: **"Pausar"** (abre opções: 30 min, 1h, até amanhã, até eu reativar) e **"Modo viagem"** (quando a pessoa está em outra cidade, o agente reaprende temporariamente, sem gerar alertas por rotas novas).

### 1.2 Abas internas
Seletor segmentado: **Rotina** | **Lugares** | **Rotas** | **Fontes** | **Histórico**

#### Aba Rotina
- Seletor do dia da semana (S T Q Q S S D).
- **Linha do tempo vertical** do dia típico, com blocos coloridos:
  - "06:30–07:40 · Casa"
  - "07:40–08:10 · Trajeto para o trabalho (carro, via Av. Agamenon)"
  - "08:10–17:50 · Trabalho · Boa Vista"
  - "18:00–18:25 · Trajeto para a academia"
  - "18:30–19:40 · Academia · Graças"
  - "20:00 · Casa"
- Cada bloco mostra: **nível de confiança** ("Acontece 9 de cada 10 semanas") e um **ícone da fonte** (ex.: ícone de Agenda, de localização, de Uber).
- Ao tocar em um bloco: `BottomSheet` com detalhes e ações **"Isso está certo"**, **"Isso mudou"** (editar horário/local) e **"Ignorar este padrão"**.
- **Compromissos de hoje** vindos da Agenda simulada ("15:00 · Dentista · Espinheiro"), com a etiqueta "O agente espera que você esteja aqui".

#### Aba Lugares
- Lista de locais habituais (Casa, Trabalho, Academia, Faculdade, Casa da mãe) com ícone, endereço aproximado, frequência ("5x por semana") e tempo médio de permanência.
- Mini-mapa com todos os locais.
- Ações: renomear, marcar como "local seguro" (o agente fica menos sensível ali) e remover.
- Seção **"Lugares novos detectados"**: "Você visitou um local novo no Pina ontem às 21h. Quer salvar?"

#### Aba Rotas
- Cards das rotas frequentes, com mini-mapa (polyline), origem → destino, horário habitual, meio de transporte (a pé, carro, ônibus, Uber/99) e duração média.
- **Faixa de tolerância**: visualização no mapa de uma "zona" em volta da rota. Explicação: "Se você sair desta área sem avisar, vou verificar se está tudo bem."
- Nível de risco do trajeto (cruzando com os dados da Rede) e sugestão de alternativa mais segura, quando houver.

#### Aba Fontes (de onde vêm os dados) ⭐
Mostra, app por app, **o que o agente está usando**. Isso reforça que é o usuário quem fornece os dados:
- Card por app conectado:
  - **Localização**: "1.240 pontos de localização nos últimos 7 dias · Usado para: detectar lugares e rotas"
  - **Google Agenda**: "8 compromissos recorrentes · Usado para: saber onde você deveria estar"
  - **Uber/99**: "42 viagens · Usado para: destinos frequentes e acompanhar viagens em andamento"
  - **Waze/Google Maps**: "3 rotas favoritas · Usado para: rotas habituais e tempo de trajeto"
  - **WhatsApp**: "Usado para: enviar alertas e localização aos seus contatos e saber se você está ativo no celular"
  - **Smartwatch**: "Usado para: detectar quedas e batimentos fora do normal"
  - **Rede Guardião (mapa colaborativo)**: "14 alertas ativos perto das suas rotas · Usado para: aumentar a atenção em trechos escuros e áreas com assaltos"
  - **Amigos**: "3 amigos compartilhando localização · Usado para: 'Estamos juntos' e para avisar amigos próximos em um alerta"
- Em cada card: toggle para pausar aquela fonte, botão "Ver dados" (lista simplificada) e "Desconectar".
- Card de apps **não conectados**, com botão "Conectar", reaproveitando o fluxo de autorização da Etapa 2.

#### Aba Histórico
- Lista de eventos de alerta (de `alertas.json` + alertas novos do store), cada um com:
  - data/hora, motivo ("Rota diferente às 19:12, 2,3 km fora do trajeto habitual");
  - **até qual etapa da cascata chegou** (ícones 🔔 📞 🚨, com o estágio alcançado destacado);
  - como foi resolvido ("Você respondeu 'Estou bem' em 40 s");
  - botão **"Isso era normal"**, que ensina o agente e reduz alertas parecidos no futuro.
- Filtros: Todos, Resolvidos na notificação, Chegaram à ligação, Acionaram contatos.

### 1.3 Ajustes rápidos (rodapé da tela)
- Sensibilidade (Tranquilo / Equilibrado / Atento).
- Link "Editar cascata e contatos" → `/perfil`.
- Link **"Como o agente funciona?"** → `/agente/como-funciona`.

---

## 2. Tela "Como funciona" (`/agente/como-funciona`)

Página explicativa, rolável, com ilustrações simples e animações ao rolar (Framer Motion). Tom didático e acolhedor. É a tela que **explica o projeto** para quem vê a demonstração.

### Seção 1 — Você conecta, o agente aprende
Ilustração: ícones dos apps (genéricos) com setas entrando em um "cérebro/escudo" central.
Texto: o usuário escolhe quais apps conectar; cada um dá uma peça da rotina (localização → onde está; Agenda → onde deveria estar; Uber/Waze → como se desloca; WhatsApp → como avisar quem você ama).

### Seção 2 — O agente cria seu "padrão normal"
Ilustração: linha do tempo de uma semana virando um padrão.
Texto: durante o período de aprendizado (7 dias), o agente observa horários, lugares e trajetos e cria um modelo do que é normal **para você**.

### Seção 3 — Monitoramento contínuo em segundo plano
Ilustração: celular com um pequeno escudo no canto.
Texto: o agente compara o que está acontecendo agora com o seu padrão, de forma leve, sem gastar muita bateria.

### Seção 4 — O que é uma "mudança brusca"?
Cards com exemplos de sinais que o agente observa:
- Saiu muito da rota habitual sem avisar.
- Ficou parado por muito tempo em um local desconhecido, em horário incomum.
- Não chegou a um compromisso da agenda e o celular está longe do local.
- Celular sem movimento e sem uso por muito tempo fora de casa.
- Viagem de Uber/99 com desvio grande do trajeto previsto.
- Smartwatch detectou queda ou batimentos muito alterados.
- Entrou em uma área com muitos relatos recentes, à noite.
- Está passando por um trecho escuro ou perto de um alerta ativo de assalto no mapa colaborativo.
- Saiu do raio de uma sessão "Estamos juntos" e não respondeu aos amigos.
- No chat, ativou o modo disfarce ou usou a frase de socorro disfarçada.

Texto: o agente combina vários sinais para dar uma **pontuação de risco** e só age quando ela passa de um limite (que depende da sensibilidade escolhida).

### Seção 5 — A cascata de segurança
Diagrama vertical animado, com tempos configuráveis:
1. 🔔 **Notificação**: "Está tudo bem?" Se responder "Estou bem", encerra.
2. 📞 **Ligação da IA**: uma voz de IA liga e pede a palavra de segurança. A palavra correta encerra; a **palavra de coação** encerra em aparência, mas avisa os contatos em silêncio.
3. 🚨 **Acionamento**: localização em tempo real para os contatos (por WhatsApp/SMS/ligação) e, se configurado, aciona a emergência (190/192/193).
Botão: **"Ver simulação"** → `/cascata`.

### Seção 6 — Evitando alarmes falsos
- Período de aprendizado.
- Botão "Vou sair da rotina" para avisar mudanças planejadas.
- Modo viagem e pausa.
- "Isso era normal": o agente aprende com o feedback.
- Locais seguros.

### Seção 7 — Sua privacidade
- Você escolhe o que conectar e pode desconectar a qualquer momento.
- Você vê tudo o que o agente aprendeu (aba Fontes).
- Dados criptografados e usados apenas para sua segurança.
- Apagar tudo com um toque.

### Rodapé
Botões: "Ver o que o agente aprendeu" (→ `/agente`) e "Testar a cascata" (→ `/cascata`).

---

## Critérios de aceite
- [ ] Tela Agente com status, pausa, modo viagem e as 5 abas funcionando.
- [ ] Cada informação da rotina mostra **de qual app veio**.
- [ ] Aba Fontes listando apps conectados e não conectados, com ações.
- [ ] Histórico mostrando até onde cada alerta chegou na cascata.
- [ ] Feedbacks "Isso está certo", "Isso mudou" e "Isso era normal" atualizando o store (com toast de confirmação).
- [ ] "Como funciona" com as 7 seções e animações ao rolar.
- [ ] Prints em `docs/telas/agente/`.
