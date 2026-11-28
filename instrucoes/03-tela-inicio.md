# Etapa 3/11 — Tela Início (painel principal)

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal. O usuário conecta seus apps (WhatsApp, Uber, Waze, Google Maps, Agenda, localização) no onboarding, e um agente de IA em segundo plano aprende sua rotina. Se houver mudança brusca de rota ou rotina, o agente reage em cascata: notificação → ligação da IA → contatos de segurança e emergência. O app também tem uma rede social de segurança e notícias por bairro.
>
> **Módulos do app (para referência):** onboarding com conexão de apps · Início · Mapa colaborativo estilo Waze (crimes, assaltos, acidentes e áreas escuras reportados pela comunidade) + feed da comunidade + notícias por bairro · Agente (rotina aprendida) · Cascata de segurança · Chat com o agente (só sobre segurança, com modo disfarce em que a IA finge ser a mãe com voz feminina) · Amigos (localização de amigos e "Estamos juntos") · Perfil. A barra inferior tem: Início, Mapa, Chat (central), Amigos, Perfil.
>
> **Já foi feito:** Etapa 1 (base, tema, componentes, dados simulados, store) e Etapa 2 (onboarding com conexão de apps, contatos, cascata e palavra de segurança).
>
> **Esta etapa:** construir a tela **Início** (`/inicio`). É a tela que o usuário vê toda vez que abre o app depois da configuração. Ela deve passar **tranquilidade**: em poucos segundos o usuário entende que está tudo bem e que o agente está cuidando dele.
>
> Use os componentes, o tema e o store já existentes.

---

## Layout (de cima para baixo)

### 1. Cabeçalho
- "Bom dia/Boa tarde/Boa noite, **[Nome]**", de acordo com o horário.
- À direita: ícone de sino (central de notificações, abre um `BottomSheet` com notificações simuladas) e avatar (vai para `/perfil`).

### 2. Card de status principal (grande, em destaque)
Muda conforme o estado do agente e da rotina:

| Estado | Visual | Texto |
|---|---|---|
| Tudo normal | fundo `primary-soft`, ícone escudo com check, pulsação suave | **"Tudo certo por aqui"** · "Você está na sua rotina normal." |
| Aprendendo | fundo `primary-soft`, ícone de "cérebro/sparkle" | **"Aprendendo sua rotina"** · barra "Dia 3 de 7" |
| Desvio detectado | fundo `warning-soft`, ícone coral | **"Algo diferente na sua rotina"** · "Você saiu da rota habitual de volta para casa." + botões "Estou bem" e "Ver detalhes" |
| Agente pausado | fundo cinza claro | **"Agente pausado até 18:00"** · botão "Retomar" |
| Alerta em andamento | fundo `danger` suave | **"Alerta em andamento"** · "Seus contatos foram avisados" + botão "Cancelar alerta" |

Abaixo do status, uma linha pequena: "Última verificação há 2 min · 5 apps conectados".

### 3. Agora e a seguir (card)
Com base em `rotina.json` e na Agenda simulada:
- **Agora:** "No trabalho · Boa Vista" (com ícone do local)
- **Próximo:** "Academia às 18:30 · Graças"
- **Rota prevista:** mini-mapa estático (Leaflet sem interação) mostrando a rota habitual entre os dois pontos, com tempo estimado ("22 min de carro").
- Selo do nível de risco do trajeto (`RiskIndicator`): ex.: "Trajeto de risco médio após 21h". Tocar abre a rota no mapa da Rede.

### 4. Ações rápidas (grade 2x2 de botões com ícone)
- **Estou bem**: registra um check-in manual (toast "Check-in registrado 💚").
- **Compartilhar localização**: abre `BottomSheet` para escolher o contato e a duração (15 min, 1h, até chegar ao destino). Simulado.
- **Vou sair da rotina**: avisa o agente sobre uma mudança planejada (ex.: "Vou a uma festa no Pina até 2h"), para não gerar alerta. Campos: destino, horário de volta.
- **Alertar no mapa**: abre o **reporte rápido estilo Waze** (BottomSheet com ícones grandes: Assalto, Acidente, Pouca iluminação, Atividade suspeita, Alagamento, Outro). Dois toques e o alerta é publicado na localização atual. O formulário completo fica em `/rede/reportar`.

Abaixo da grade, uma **barra "Pergunte ao Guardião"** (parece um campo de busca, com ícone de microfone): ao tocar, abre `/chat`. Placeholder rotativo: "Como está o Pina agora à noite?", "Qual a rota mais segura até a faculdade?".

O **card de status principal** (bloco 2) é clicável e leva para `/agente`, já que o Agente não tem mais aba própria na barra inferior.

### 5. Botão de pânico
- Botão grande e circular, na cor `danger`, com o texto **"Segure para pedir ajuda"**.
- Precisa ser **segurado por 3 segundos** (anel de progresso em volta enquanto segura), para evitar toques acidentais.
- Ao completar: vibração (se suportado) e navegação para `/cascata?inicio=etapa3`, pulando direto para o acionamento dos contatos.
- Texto pequeno abaixo: "Seus contatos de segurança serão avisados imediatamente."

### 6. Sua região (card)
- Bairro atual (simulado) com `RiskIndicator` e índice.
- "3 relatos nas últimas 24h perto de você" → vai para `/rede`.
- Manchete mais recente do bairro → vai para `/noticias`.

### 6.1 Alertas perto de você (faixa horizontal)
- Carrossel de alertas ativos da comunidade a até 1 km (de `ocorrencias.json` com `status: ativo`): ícone, tipo, distância e há quanto tempo ("🌑 Pouca iluminação · 300 m · confirmado há 20 min", "🚗 Acidente · 800 m · há 15 min").
- Tocar abre o alerta no mapa (`/rede`).

### 6.2 Amigos (card)
- Avatares dos amigos que estão por perto ou compartilhando localização agora ("Lucas e Bia estão a menos de 2 km").
- Se houver uma sessão **"Estamos juntos"** ativa: card em destaque com o nome do grupo, o nº de pessoas dentro do raio ("4 de 4 dentro do raio ✓") e o botão "Abrir".
- Senão: botão "Criar 'Estamos juntos'" → `/amigos`.

### 7. Atividade do agente (lista curta)
Últimos 3 eventos, com horário:
- "08:12 · Rota casa → trabalho dentro do padrão"
- "12:40 · Saída para almoço reconhecida"
- "Ontem · Desvio de rota resolvido por notificação"
Link "Ver tudo" → `/agente`.

### 8. Botão de demonstração (discreto, no final da página)
- Texto pequeno: **"🎬 Modo demonstração: simular desvio de rotina"**.
- Ao tocar: o card de status muda para "Desvio detectado" e, após 2 segundos, inicia a cascata (`/cascata`).

---

## Comportamentos
- Todos os dados vêm de `services/` (com o carregamento simulado). Mostrar skeletons enquanto carrega.
- Puxar para baixo atualiza (pull to refresh simulado).
- O estado do card de status é lido do store (`statusAgente` e um novo campo `estadoRotina`: "normal" | "desvio" | "alerta").

## Critérios de aceite
- [ ] Todos os 8 blocos implementados, com dados simulados.
- [ ] Card de status com os 5 estados (crie uma forma de alternar entre eles para testar, ex.: na página `/componentes`).
- [ ] Botão de pânico com "segurar 3 segundos" funcionando.
- [ ] "Compartilhar localização" e "Vou sair da rotina" com seus BottomSheets.
- [ ] Reporte rápido estilo Waze funcionando a partir do Início, com o alerta aparecendo no mapa.
- [ ] Barra "Pergunte ao Guardião", faixa de alertas próximos e card de Amigos/"Estamos juntos" (ligações para `/chat` e `/amigos` podem cair nas páginas provisórias até as Etapas 8 e 9).
- [ ] Botão de demonstração levando ao fluxo da cascata (a tela da cascata será feita na Etapa 7; por enquanto, a rota provisória basta).
- [ ] Visual limpo: a tela não pode parecer poluída. Priorize o card de status.
- [ ] Prints em `docs/telas/inicio/`.
