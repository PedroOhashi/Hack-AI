# Etapa 9/11 — Amigos: localização de amigos e "Estamos juntos"

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal. Um agente de IA em segundo plano aprende a rotina do usuário a partir dos apps conectados e reage em cascata (notificação → ligação da IA → contatos e emergência). O app tem mapa colaborativo estilo Waze, notícias por bairro e chat com o agente (com modo disfarce).
>
> **Módulos do app (para referência):** onboarding · Início · Mapa colaborativo + comunidade + notícias · Agente · Cascata · Chat · **Amigos ("Estamos juntos")** · Perfil. Barra inferior: Início, Mapa, Chat (central), **Amigos**, Perfil.
>
> **Já foi feito:** Etapas 1 a 8 (base, onboarding, Início, Rede/mapa colaborativo, Notícias, Agente, cascata e Chat).
>
> **Esta etapa:** construir a aba **Amigos** (`/amigos`), onde o usuário:
> 1. **Adiciona amigos** e **vê a localização** dos amigos que aceitaram compartilhar.
> 2. Usa o **"Estamos juntos"**: quando um grupo está no mesmo lugar (festa, show, faculdade, praia), cria-se um **raio** em volta do grupo. **Se alguém sair do raio, os outros amigos são notificados.**
>
> Tudo simulado com `amigos.json` e com o movimento simulado dos pontos no mapa. **Amigos** (compartilham localização no dia a dia) são diferentes dos **contatos de segurança** (acionados em emergência), embora uma pessoa possa estar nas duas listas.

---

## 1. Tela Amigos (`/amigos`)

### 1.1 Layout
- Metade superior: **mapa** (Leaflet, mesmo estilo do resto do app) com os amigos.
- Metade inferior: **painel arrastável** (BottomSheet fixo, que pode ser expandido) com:
  - card de destaque **"Estamos juntos"** (seção 3);
  - lista de amigos;
  - botão "+ Adicionar amigo".
- Seletor no topo do painel: **Amigos** | **Grupos**.

### 1.2 Amigos no mapa
- Cada amigo aparece como um **avatar redondo** (foto ou iniciais com borda colorida) na posição dele.
- Status por cor da borda: verde = compartilhando ao vivo; cinza = última posição conhecida (mostrar "há 25 min"); sem marcador = pausado.
- Um pequeno selo no avatar: 🚶 em movimento, 🏠 em casa, 🔋 bateria baixa (abaixo de 15%).
- Ao tocar no avatar: card com nome, endereço aproximado ("Perto da Praça de Casa Forte"), atualizado "agora", bateria, distância de você e botões **"Ligar"**, **"Mensagem"** (abre o WhatsApp simulado), **"Como chegar"** (rota segura até ele) e **"Pedir para avisar quando chegar"**.
- **Alertas da comunidade** perto de um amigo aparecem de leve no mapa. Se um amigo estiver numa área com alerta ativo de assalto, mostrar um aviso discreto: "Bia está perto de uma área com alerta recente".
- Animação: os pontos se movem suavemente a cada poucos segundos (posições simuladas).

### 1.3 Lista de amigos
- Ordenada por distância. Cada item: avatar, nome, status ("Em movimento · 1,2 km"), última atualização e ícone de ações.
- Seção "Pedidos de amizade" (aceitar/recusar), com os 2 pedidos pendentes do JSON.
- Ações por amigo (menu "…"): ver no mapa, **"Avisar quando chegar"** (o amigo recebe uma notificação quando o usuário chega em casa, e vice-versa), parar de compartilhar com ele, remover amigo.

### 1.4 Adicionar amigo
BottomSheet com 3 opções:
- **Pelo telefone** (campo com máscara) ou importando dos contatos do celular (lista simulada).
- **Pelo código** pessoal do usuário (ex.: `GUARD-4F7K`), com botão de copiar.
- **Por QR code** (mostrar um QR gerado com uma biblioteca como `qrcode.react`, e um botão "Ler QR" simulado).
- Ao enviar: "Convite enviado para Lucas. Vocês vão se ver no mapa quando ele aceitar." Botão na demo: "Simular: amigo aceitou".
- **Consentimento mútuo obrigatório**: só aparece no mapa quem aceitou.

### 1.5 Controle do meu compartilhamento (topo da tela, sempre visível)
Chip com o estado atual: **"Compartilhando com 5 amigos"**. Ao tocar, abre as opções:
- **Sempre**
- **Temporário**: por 1h, 3h ou até eu chegar em casa
- **Só durante trajetos**
- **Pausado** (modo invisível; mostra a última posição ou nada, à escolha)
- Escolher **com quem** compartilhar (todos ou amigos selecionados).

---

## 2. Compartilhar trajeto
- Botão "Compartilhar trajeto" (também disponível na Rota segura): os amigos escolhidos veem a rota e o progresso, com a previsão de chegada.
- Ao chegar ao destino: notificação automática para eles: "Ana chegou em casa ✓".
- Se o trajeto parar por muito tempo ou desviar muito: os amigos recebem "Ana parou há 10 min fora do trajeto", com os botões "Ligar" e "Ver no mapa" (e o agente pode iniciar a cascata).

---

## 3. "Estamos juntos" ⭐

### 3.1 O que é
Quando um grupo de amigos sai junto (festa, show, bar, praia, aula), eles criam uma **sessão "Estamos juntos"**. O app desenha um **raio (círculo) em volta do grupo**. Se alguém se afastar além desse raio, **todos do grupo são notificados**, e quem saiu também recebe uma verificação. Ninguém fica para trás sem que os outros percebam.

### 3.2 Criar uma sessão (`/amigos/estamos-juntos/novo`)
Formulário curto:
1. **Nome do rolê** (ex.: "Show no Marco Zero"), opcional, com emoji.
2. **Quem está junto**: selecionar amigos. O app sugere quem está **a menos de 100 m** agora ("Lucas, Bia e Rafa estão aqui perto. Adicionar?").
3. **Tamanho do raio**: slider de 50 m a 1 km, com prévia do círculo no mapa e sugestões por tipo de lugar (bar 50 m, festa 100 m, show 300 m, praia 500 m).
4. **Centro do raio**:
   - **Fixo no local** (ex.: o endereço da festa), ou
   - **Acompanha o grupo** (o centro é calculado como o ponto médio dos membros e se move com eles, útil para quem está caminhando junto).
5. **Até quando**: horário de término (ex.: 03:00) ou "até eu encerrar".
6. **O que fazer quando alguém sair do raio**: notificar o grupo (sempre); perguntar para quem saiu se está bem (padrão ligado); se quem saiu não responder em X min, **acionar a cascata do agente** para essa pessoa (opcional).
- Botão **"Começar"**: os amigos recebem um convite "Ana te adicionou em 'Show no Marco Zero'. Entrar?". Na demo, todos aceitam automaticamente depois de 2 s.

### 3.3 Tela da sessão ativa (`/amigos/estamos-juntos/:id`)
- **Mapa** centralizado no grupo, com o **círculo do raio** desenhado (preenchimento `primary` com opacidade 0,12 e borda `primary`) e os avatares dos membros.
- **Contador grande**: "4 de 4 dentro do raio ✓" (verde) ou "3 de 4 dentro do raio" (coral).
- Lista de membros: nome, distância do centro ("a 40 m") e estado (dentro / saindo / fora / sem sinal).
- **Estado "saindo"**: quando alguém está a mais de 80% do raio, a borda do avatar fica âmbar ("Rafa está se afastando").
- Ações: **"Estou saindo"** (avisar que vai embora de propósito, sem gerar alerta, com a opção de compartilhar o trajeto até em casa), editar o raio, adicionar pessoa, encerrar sessão (só quem criou, ou cada um sai individualmente).
- **Linha do tempo** da sessão: "22:10 · Sessão iniciada", "23:42 · Rafa saiu do raio", "23:44 · Rafa respondeu: estou bem, fui ao banheiro".

### 3.4 Quando alguém sai do raio
**Para os outros membros:**
- Notificação push simulada: **"⚠️ Rafa saiu do raio de 'Show no Marco Zero' · está a 320 m"**.
- Na tela da sessão: o avatar do Rafa fica fora do círculo, com a linha tracejada até o centro e o banner "Rafa saiu do raio há 1 min".
- Botões: **"Ligar para o Rafa"**, **"Ver no mapa"**, **"Ir até ele"** (rota a pé) e **"Ele está comigo/tudo bem"** (encerra o aviso para todos).

**Para quem saiu (o Rafa):**
- Notificação: "Você saiu do raio do grupo. Está tudo bem?" com os botões **"Estou bem"** | **"Preciso de ajuda"** | **"Fui embora"** (encerra a participação dele e oferece "compartilhar trajeto até em casa").
- Se não responder no tempo configurado e a opção estiver ligada: o grupo recebe "Rafa não respondeu" e a **cascata do agente** começa para ele (Etapa 7).

**Voltando ao raio:** notificação leve para o grupo: "Rafa voltou ✓".

### 3.5 Fim da sessão
- No horário configurado, ou ao encerrar: o resumo "Todos saíram juntos?" com a lista de quem já está em casa.
- Opção **"Avisem quando chegarem"**: cada membro compartilha o trajeto até em casa e, quando todos chegarem, o grupo recebe "Todo mundo chegou em casa 💚".

### 3.6 Simulação para a demonstração
Painel do apresentador (botão flutuante 🎬) com:
- "Criar sessão de exemplo" (4 amigos num show no Marco Zero, raio de 300 m).
- **"Fazer o Rafa sair do raio"**: anima o avatar andando para fora do círculo.
- "Rafa responde: estou bem" / "Rafa não responde" (inicia a cascata para ele).
- "Rafa volta para o raio".
- "Encerrar e todos voltarem para casa".

---

## 4. Integrações com o resto do app
- **Início**: card "Amigos por perto" e sessão ativa (Etapa 3).
- **Cascata**: na Etapa 3 da cascata, os amigos próximos e os membros da sessão também são avisados.
- **Chat**: "Onde está o Lucas?" responde só se o Lucas compartilhar com o usuário.
- **Agente**: sair do raio sem responder entra como sinal na pontuação de risco.
- **Perfil**: configurações de compartilhamento e lista de amigos (Etapa 10).

## 5. Privacidade
- Ver a localização exige **consentimento dos dois lados**, e qualquer um pode parar de compartilhar a qualquer momento.
- O amigo vê **quando** você pausou ("Ana pausou o compartilhamento"), mas não onde você está.
- Histórico de localização de amigos **não é guardado**: só a posição atual.
- Sessões "Estamos juntos" terminam automaticamente no horário definido (máximo de 12 horas).

## 6. Critérios de aceite
- [ ] Mapa com os amigos (avatares, status, movimento simulado) e card de ações.
- [ ] Lista, pedidos de amizade e adicionar amigo por telefone, código e QR.
- [ ] Controle de compartilhamento (sempre, temporário, só trajetos, pausado, com quem).
- [ ] Compartilhar trajeto com aviso de chegada.
- [ ] Criar uma sessão "Estamos juntos" com raio ajustável, centro fixo ou acompanhando o grupo.
- [ ] Círculo do raio no mapa e o contador de quem está dentro.
- [ ] Notificação para o grupo quando alguém sai do raio, verificação para quem saiu e, se ele não responder, cascata.
- [ ] "Estou saindo", voltar ao raio e fim da sessão com "Avisem quando chegarem".
- [ ] Painel do apresentador com os cenários.
- [ ] GIF ou vídeo de alguém saindo do raio em `docs/telas/amigos/`.
