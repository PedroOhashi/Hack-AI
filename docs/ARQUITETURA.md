# Guardião — Arquitetura técnica

> Como o agente do Guardião funcionaria **de verdade**, fora do protótipo.
> O app neste repositório é uma demonstração navegável (React + dados simulados); este documento
> descreve o sistema real que ele representa, para avaliadores, professores e futuros desenvolvedores.

---

## A1. Visão geral

```mermaid
flowchart TB
    subgraph Celular["📱 Celular do usuário"]
        App["App mobile (React Native)"]
        BG["Serviço em segundo plano<br/>localização · sensores · notificações"]
        Local["Processamento local<br/>motor de rotina (leve) + cache"]
        App <--> Local
        App <--> BG
        BG --> Local
    end

    subgraph Integracoes["🔌 Camada de integrações"]
        IL["Localização do celular (GPS/OS)"]
        IG["Google Agenda · Maps · Takeout"]
        IU["Uber · 99 · Waze"]
        IW["WhatsApp (Notification Listener)"]
        IS["Smartwatch (HealthKit / Health Connect)"]
    end

    subgraph Backend["☁️ Backend"]
        API["API (REST/WebSocket)"]
        DB[("Banco de dados")]
        Fila[("Fila de eventos")]
        Rotina["Motor de rotina<br/>(aprendizado do padrão)"]
        Risco["Motor de risco<br/>(anomalias + pontuação)"]
        Cascata["Orquestrador da cascata<br/>(máquina de estados)"]
        API --> DB
        API --> Fila
        Fila --> Rotina --> Risco --> Cascata
    end

    subgraph Comun["👥 Rede e conteúdo"]
        Comunidade["Rede da comunidade<br/>relatos · reputação · moderação"]
        Noticias["Agregador de notícias<br/>RSS · dados abertos SDS"]
        Comunidade --> Risco
        Noticias --> Risco
    end

    subgraph Canais["📞 Serviços de comunicação"]
        Push["Push (FCM/APNs)"]
        WA["WhatsApp Business API"]
        SMS["SMS"]
        Voz["Telefonia + voz de IA<br/>(TTS/STT)"]
        Cascata --> Push & WA & SMS & Voz
    end

    BG -->|sinais brutos| API
    Integracoes -->|dados autorizados| API
    Push & WA & SMS & Voz --> Contatos["Contatos de segurança + emergência"]
    App <-->|alertas/rotas| API
```

**Ideia central:** o celular coleta sinais (localização, agenda, viagens, notificações,
smartwatch) — tudo com consentimento explícito. O backend aprende o **padrão** do usuário,
pontua **anomalias** e, só quando o risco passa do limite, dispara a **cascata**, que
escala de uma notificação silenciosa até contatos e emergência.

---

## A2. Integrações: como o usuário conecta cada app

| App | Dado obtido | Como o agente usa | Forma de conexão | Dificuldade | Aprovação do provedor? |
|---|---|---|---|---|---|
| **Localização** | Pontos GPS contínuos, geofences | Base do motor de rotina; desvio de rota; paradas incomuns | Permissão nativa (`ACCESS_BACKGROUND_LOCATION` no Android; "Sempre" no iOS) + geofencing da plataforma | ★ Baixa | Não (só revisão da loja) |
| **Google Agenda** | Compromissos com local e horário | "Expectativas" do dia: aula às 19h → estar no endereço esperado | OAuth 2.0 + Calendar API | ★ Baixa | Verificação OAuth do Google |
| **Google Maps** | Histórico de locais (Linha do Tempo), casa/trabalho | Acelera o aprendizado de rotina no primeiro dia | OAuth (escopo limitado) ou **importação via Google Takeout** autorizada, quando a API não liberar | ★★ Média | Verificação OAuth + escopos sensíveis |
| **Uber / 99** | Viagens: origem, destino, ETA, status | Desvio de trajeto em corrida é sinal forte de risco | APIs de parceiros quando disponíveis; **alternativas**: leitura das notificações de viagem (Android Notification Listener) ou e-mails de recibo com permissão | ★★★ Alta | Sim (programa de parceiros) |
| **Waze** | Casa, trabalho, favoritos; trajeto em andamento | Lugares conhecidos + ETA de trajeto em tempo real | Importação de favoritos; usuário pode "enviar ETA" para o Guardião | ★★ Média | Parcial (compartilhamento é nativo) |
| **WhatsApp** | Confirmação de resposta dos contatos; atividade | Enviar alertas aos contatos; detectar se o usuário está ativo | **Envio**: WhatsApp Business API. **Leitura de atividade**: Notification Listener (Android, com permissão) — nunca o conteúdo das mensagens | ★★★ Alta | Sim (Meta, Business API) |
| **Smartwatch / Saúde** | Batimentos, queda, imobilidade | Queda + imobilidade + fora da rotina = sinal de emergência | Apple HealthKit / Google Health Connect | ★★ Média | Revisão de escopo de saúde |

**Ordem de implementação proposta** (do mais simples ao mais complexo):

1. Localização + Google Agenda (cobre 80% do valor com permissões nativas)
2. Google Maps/Takeout + Waze (favoritos aceleram a rotina)
3. Smartwatch (HealthKit/Health Connect)
4. WhatsApp Business API (envio de alertas)
5. Uber/99 (parcerias ou heurísticas por notificação)

---

## A3. Modelo de rotina

**De pontos GPS a lugares e trajetos:**

```mermaid
flowchart LR
    P["Pontos GPS<br/>(1 a cada 60 s, batch)"] --> C["Clusterização<br/>DBSCAN (eps ≈ 80 m)"]
    C --> L["Lugares<br/>Casa · Trabalho · Academia<br/>+ raio e nome manual"]
    P --> T["Trajetos<br/>sequência Casa→Trabalho<br/>com duração típica"]
    L --> S["Padrão semanal<br/>dia × horário × lugar"]
    T --> S
```

- **Lugares**: DBSCAN sobre os pontos parados (velocidade < 3 km/h por ≥ 10 min). Cada cluster
  vira um "lugar" com centro + raio; os mais frequentes são sugeridos ao usuário para nomear
  ("é sua casa?", "é seu trabalho?").
- **Padrão semanal**: matriz `dia da semana × janela de 30 min × lugar/probabilidade`.
  Ex.: segunda 18h–19h → 92% de chance de estar a caminho da academia.
- **Período de aprendizado**: 7 dias iniciais ("Aprendendo sua rotina"), depois **atualização
  contínua** — cada dia novo pondera mais que um dia antigo (decaimento exponencial).
- **Agenda como expectativa**: compromissos com local sobrescrevem o padrão naquele horário
  ("reunião às 15h no Pina" → estar no Pina às 15h é normal, mesmo que nunca tenha ido).

---

## A4. Motor de risco

**Sinais observados** (cada um tem peso e prazo de validade):

| Sinal | Peso | Exemplo |
|---|---|---|
| Desvio de rota em trajeto conhecido | +35 | Saiu 800 m da rota casa→faculdade |
| Tempo parado em lugar desconhecido | +25 | 40 min parada num ponto que nunca visitou |
| Compromisso perdido | +15 | Não chegou à aula às 19h |
| Inatividade do celular | +20 | Nenhuma interação há 90 min (horário ativo) |
| Desvio na viagem de Uber | +40 | Corrida desviou 1 km do trajeto do app |
| Queda detectada pelo smartwatch | +50 | Queda + imobilidade |
| Entrar em área com relatos recentes | +10 | Rua com 2 relatos de assalto na semana |
| Horário incomum | +10 | Fora de casa às 3h sem padrão |

**Pontuação:** soma dos pesos ativos, com bônus de combinação (dois sinais fracos
simultâneos valem mais que a soma — ex.: `horário incomum` só pesa junto de outro sinal).

> Exemplo: quarta 23h40, usuária desvia 700 m da rota casa→trabalho e para num beco por 20 min:
> `35 (desvio) + 25 (parada) + 10 (horário) = 70` → **alerta** (limite do modo "equilibrado").

**Limites por sensibilidade** (configurável em Perfil → Sensibilidade):

| Nível | Limite para iniciar a cascata | Tolerâncias |
|---|---|---|
| Tranquilo | ≥ 85 | desvio > 1 km · parado > 60 min |
| Equilibrado | ≥ 70 | desvio > 500 m · parado > 30 min |
| Atento | ≥ 55 | desvio > 200 m · parado > 15 min |

**Abordagem inicial vs. futuro:** começa com **regras + pesos** (auditável, explicável ao
usuário — "alertei porque você desviou da rota e ficou parada"). A evolução é um modelo de
**detecção de anomalias** (ex.: Isolation Forest ou autoencoder) treinado no padrão
individual, mantendo as regras como piso de segurança.

**Estratégias contra alarmes falsos:**
- Aprendizado: relatar "isso era normal" reduz o peso daquele sinal naquele contexto.
- Botão **"Vou sair da rotina"** na tela Início (suspende expectativas até horário marcado).
- **Modo viagem**: pausa a rotina, mantém só monitoramento de alertas.
- **Locais seguros**: lugares marcados pelo usuário (casa da mãe, sítio) não geram sinais.
- Horários silenciosos: de madrugada o agente hesita mais antes de escalar.

---

## A5. Orquestrador da cascata

Máquina de estados implementada na Etapa 7 do protótipo:

```mermaid
stateDiagram-v2
    [*] --> MONITORANDO
    MONITORANDO --> DETECCAO : risco ≥ limite
    DETECCAO --> NOTIFICACAO : sinais confirmados
    NOTIFICACAO --> LIGACAO : sem resposta (esperaNotificacaoMin)
    NOTIFICACAO --> MONITORANDO : usuário toca "estou bem"
    LIGACAO --> MONITORANDO : palavra de segurança correta
    LIGACAO --> LIGACAO : palavra errada (tenta 2x)
    LIGACAO --> ALERTA_SILENCIOSO : palavra de coação
    LIGACAO --> ACIONAMENTO : não atende (esperaLigacaoMin)
    ACIONAMENTO --> ENCERRAMENTO : contato confirma resgate
    ALERTA_SILENCIOSO --> ENCERRAMENTO : contato acionado em silêncio
    ENCERRAMENTO --> MONITORANDO : evento registrado no histórico
```

- **`NOTIFICACAO`** — push + som: "Notei algo diferente. Está tudo bem?" Espera
  `esperaNotificacaoMin` (1/2/5/10 min). Responder encerra sem avisar ninguém.
- **`LIGACAO`** — telefonia real + voz sintética: a IA liga, se apresenta e pede a
  **palavra de segurança**. Reconhecimento de fala valida a resposta; palavra errada
  → repete (configurável, até 2 tentativas). Espera `esperaLigacaoMin` por tentativa.
- **Palavra de coação** → `ALERTA_SILENCIOSO`: a ligação finge encerrar normalmente
  ("Que bom! Tenha uma boa noite."), mas os contatos já recebem alerta e localização
  — sem nenhum sinal na tela de que algo foi acionado.
- **`ACIONAMENTO`** — mensagem a todos os contatos (WhatsApp + SMS) com nome, localização
  ao vivo e contexto ("desviou da rota casa→trabalho às 23h40"); checklist orienta o que
  fazer; se `acionarEmergencia` estiver ligado, dispara os serviços habilitados.
- **`ENCERRAMENTO`** — registra motivo, etapa alcançada e resolução no histórico do agente.

**Sem internet:** a cascata roda local até `LIGACAO` via SMS/telefonia; sem dados móveis,
a verificação cai para SMS ("Responda SIM ou a palavra de segurança").
**Celular sem bateria/desligado:** o backend detecta perda de telemetria; se ela ocorrer
durante um estado de risco, o **último local conhecido** já vai na mensagem aos contatos.

**Acionamento de emergência real (190/192/193):** discagem direta por app exige acordos
com os órgãos públicos. Alternativas realistas: (a) ligar para o contato principal com
orientação de acionar a emergência; (b) discagem rápida assistida na tela do usuário;
(c) parceria com centrais privadas de monitoramento que já têm canal com a polícia.

---

## A6. Mapa colaborativo, rede da comunidade e notícias

**Alertas no mapa (estilo Waze):**

- Modelo: `{ categoria (segurança|trânsito|iluminação), tipo, posição, autor, reputação_autor, criadoEm, expiraEm, status }`.
- **Expiração por tipo**: acidente ~2h, blitz ~1h, assalto/reportagem ~7 dias, poste apagado até ser marcado "resolvido".
- Confirmação colaborativa **"Ainda está lá / Não está mais lá"** — voto único por usuário
  (alternável), como implementado no protótipo. Maioria negativa derruba o alerta cedo.
- A **reputação do autor** pondera o peso do alerta no nível de risco e no destaque visual.
- **Áreas escuras**: polylines de trechos de rua reportados como mal iluminados, desenhadas
  como faixas escuras sobre o mapa. Cruzamento futuro com **dados abertos de iluminação
  pública** da prefeitura para priorizar trechos confirmados.
- **Tempo real**: WebSockets (ou push) difundem alertas novos num raio de ~2 km.
- Os alertas alimentam dois consumidores: o **motor de risco** (entrar em área quente soma
  pontos) e a **rota segura** (trechos com alertas/áreas escuras recebem custo maior no
  grafo de roteamento, preferindo ruas movimentadas e iluminadas).

**Rede da comunidade:** relatos com confirmações, "útil" e comentários; **reputação**
(+5 alerta enviado, +2 confirmação recebida, +1 "obrigado", −3 maioria "não está mais lá",
−10 removido pela moderação). Moderação híbrida: denúncia comunitária → fila humana;
quem acumula remoções perde peso dos relatos.

**Nível de risco do bairro:** média ponderada de
`(relatos recentes × reputação do autor) + notícias de criminalidade + dados públicos da SDS`
normalizado 0–100 → faixas (seguro/atenção/perigo) exibidas nos cards de bairro.

**Notícias por bairro:** ingestão por RSS de portais locais + bases abertas da Secretaria
de Defesa Social; classificação por geocodificação do texto (menção de bairro/rua) e por
tema (assalto, tiroteio, trânsito); deduplicação por similaridade de título + mesmo dia.

---

## A6b. Chat com o agente e modo disfarce

```mermaid
flowchart LR
    U["Mensagem do usuário<br/>(texto ou voz→texto)"] --> C["Classificador de escopo<br/>segurança? barato, antes do LLM"]
    C -->|fora| R["Recusa gentil + redireciona<br/>para tema de segurança"]
    C -->|dentro| M["Modelo de linguagem<br/>prompt de sistema restrito"]
    M --> T{"precisa de dados?"}
    T -->|sim| F["Ferramentas:<br/>bairro·alertas·rota·amigos·cascata"]
    F --> M
    T -->|não| M
    M --> O["Resposta + cards ricos<br/>(opcional: voz TTS)"]
```

- O prompt de sistema está em [`docs/prompt-sistema-chat.md`](prompt-sistema-chat.md):
  escopo limitado a segurança, tom acolhedor e instruções de urgência.
- **Ferramentas** expostas ao modelo: `consultar_bairro`, `alertas_proximos`,
  `calcular_rota_segura`, `status_amigos`, `sugerir_relato`, `iniciar_cascata` (exige
  confirmação do usuário, salvo protocolo de urgência).
- **Classificador de escopo** antes do modelo: pergunta fora de segurança → recusa barata
  sem chamar o LLM (economia e previsibilidade).
- **Voz:** STT no aparelho ou streaming; TTS com vozes naturais e **latência < ~300 ms**
  para soar como ligação real.

**Detecção do disfarce:** nas primeiras falas, o sistema procura saudação + apelido da
persona configurada ("Oi, mãe", "alô, filho?") e a **ausência** do nome do assistente.
Classificador de intenção como evolução. Falso positivo (a pessoa ligou de verdade para a
mãe) é seguro: o disfarce só compartilha localização com os contatos cadastrados e pode ser
encerrado com a despedida combinada — nunca aciona ninguém sem a frase de socorro ou sem
resposta às perguntas.

**Diálogo da persona:** máquina de estados `abertura → perguntas de sim/não → proteção
social → escalada ou despedida`; respostas por toque no teclado (1 = sim, 2 = não) quando
falar é arriscado; a **frase de socorro** pula direto para a escalada silenciosa.
**Discrição absoluta:** durante o disfarce nenhuma notificação, som ou elemento do Guardião
aparece — inclusive a barra de navegação some (já implementado no protótipo).

---

## A6c. Amigos e "Estamos juntos"

- **Compartilhamento bilateral**: só após aceite mútuo; modos `sempre`, `por período`,
  `durante trajetos`, `pausado`. Frequência de atualização adaptativa (30 s em movimento,
  5 min parado) para economizar bateria.
- **Geofence dinâmica do Estamos juntos**:
  - Centro: fixo (ponto escolhido, ex.: festa) ou **ponto médio** recalculado a cada leitura.
  - Distância de cada membro ao centro via **Haversine**:
    `d = 2R · arcsin(√(sin²(Δφ/2) + cos φ₁ cos φ₂ sin²(Δλ/2)))`, R = 6.371 km.
  - Estado **"saindo"** a 80% do raio (chip amarelo); **"fora"** além do raio.
  - Tolerância ao GPS ruim: exige **2 leituras consecutivas** fora do raio antes de notificar.
  - Membro sem sinal: mantém última posição com selo "sem sinal há N min"; se passar do
    tempo configurado, vira verificação igual à cascata.
- **Fluxo:** sai do raio → grupo é notificado → a pessoa recebe "está tudo bem?" →
  responde (ok, encerra) ou não responde em `esperaMin` → cascata dela é iniciada se o grupo
  configurou. Tudo com linha do tempo registrada na sessão (como no protótipo).

---

## A7. Privacidade, segurança e LGPD

- **Base legal:** consentimento livre, específico e granular — cada integração pede
  autorização separada, com explicação do que é e do que **não** é acessado.
- **Minimização e finalidade:** coleta-se apenas sinais necessários à proteção;
  conteúdo de mensagens nunca é lido (só metadados de atividade).
- **Direitos do titular** (já refletidos na tela Privacidade): acesso aos dados por
  categoria, correção, **portabilidade** (exportação JSON funcional) e **exclusão**
  (histórico de localização ou tudo, com confirmação "APAGAR").
- **Criptografia:** TLS em trânsito; repouso criptografado no aparelho e no servidor;
  localização compartilhada entre amigos idealmente com criptografia ponta-a-ponta.
- **Processamento local** quando possível: o motor de rotina leve roda no aparelho e só
  envia eventos ("saiu de casa 8h12"), não o rastro bruto.
- **Retenção configurável**: 7/30/90 dias de histórico de localização.
- **Risco específico — atacante com o celular da vítima:** cancelar um alerta exige a
  palavra de segurança; a **palavra de coação** permite "confirmar que está bem" enquanto
  o resgate é acionado em silêncio; o modo disfarce não deixa vestígios na interface.

---

## A8. Custos e roadmap

**Itens mais caros (ordem de grandeza por usuário/mês em uso real):**

| Item | Custo típico | Observação |
|---|---|---|
| Telefonia + voz de IA (TTS/STT) | ~US$ 0,05–0,20/min | Só em verificações reais — raras |
| WhatsApp Business API | ~US$ 0,02–0,08/conversa | Alternativa: SMS em paralelo |
| Mapas/tiles | baixo | OSM gratuito; Google Maps tem cota free |
| LLM do chat | ~US$ 0,001–0,01/conversa | Classificador de escopo barateia muito |
| Backend/servidores | escala com usuários ativos | Telemetria é o volume dominante |

**Roadmap em 3 fases:**

1. **MVP** — localização + Google Agenda; regras simples de risco; cascata com
   push + SMS + ligação telefônica para contatos; rede da comunidade com reputação.
2. **Fase 2** — ligação com voz de IA + palavra de segurança; chat com LLM e modo
   disfarce; WhatsApp Business; Uber/Waze; notícias automatizadas; "Estamos juntos"
   com localização em tempo real.
3. **Fase 3** — modelo de anomalias com IA (substituindo parte das regras); smartwatch
   (queda/imobilidade); parcerias com órgãos de segurança e prefeituras (iluminação
   pública, acionamento de emergência).

---

*Documento da Etapa 11 — Hack-AI. Protótipo: React + TypeScript + Vite; todos os dados são simulados.*
