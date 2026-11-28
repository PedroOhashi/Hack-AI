# Etapa 4/11 — Rede de segurança: mapa colaborativo estilo Waze, comunidade e relatos

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal com um agente de IA reativo (aprende a rotina com os apps conectados e reage em cascata a mudanças bruscas). Além do agente, o app tem uma **rede de segurança** com duas partes:
> 1. Um **mapa colaborativo, no estilo do Waze**, alimentado **pela própria comunidade** em tempo real com alertas de **crimes e assaltos**, **acidentes** e **lugares escuros/com pouca iluminação**.
> 2. Uma **rede social de segurança**, como um **"LinkedIn da segurança"**, com relatos, reputação e feedback da comunidade por região.
>
> **Módulos do app (para referência):** onboarding com conexão de apps · Início · Mapa colaborativo + comunidade + notícias · Agente · Cascata de segurança · Chat com o agente · Amigos ("Estamos juntos") · Perfil. Barra inferior: Início, Mapa, Chat (central), Amigos, Perfil.
>
> **Já foi feito:** Etapas 1 a 3 (base, onboarding, tela Início).
>
> **Esta etapa:** construir a aba **Mapa/Rede** (`/rede`), o **reporte de alertas** (rápido e completo), a **rota segura** (`/rede/rota-segura`), o **detalhe da região** (`/rede/regiao/:id`) e o **perfil público** de membros (`/rede/membro/:id`).
>
> Use os componentes, o tema e os dados existentes (`ocorrencias.json`, `areas-escuras.json`, `bairros.json`, `usuarios-comunidade.json`).

---

## 1. Estrutura da tela `/rede`

No topo, um **seletor segmentado** com três visões: **Mapa** | **Comunidade** | **Notícias**.
(A visão Notícias será construída na Etapa 5; por enquanto, deixe um placeholder.)

---

## 2. Visão Mapa: o "Waze da segurança" ⭐

### 2.1 Mapa base
- Mapa Leaflet em tela quase cheia, centralizado na localização simulada do usuário (ponto azul pulsante com a direção).
- Estilo claro e suave (ex.: tiles CartoDB Positron), coerente com a identidade minimalista.
- Mostrar também, de leve, as **rotas frequentes do usuário** (traço fino `primary` tracejado), para ele perceber os alertas no caminho do dia a dia.

### 2.2 Tipos de alerta (ícones e cores)
Cada alerta é um **pino com ícone**, no estilo Waze: círculo branco com o ícone colorido e sombra leve. Agrupar em 3 categorias:

| Categoria | Tipos | Cor do ícone | Duração padrão no mapa |
|---|---|---|---|
| 🛡️ **Segurança** | Assalto, **Assalto em andamento** (pino pulsante), Tentativa de assalto, Furto, Assédio, Atividade suspeita | coral `warning` (assalto em andamento: `danger`) | em andamento: 1h · demais: 24h no modo "Agora", depois só no histórico |
| 🚗 **Trânsito** | Acidente, Alagamento, Via interditada | âmbar `#F2A65A` | 2h (ou até a comunidade negar) |
| 🌑 **Iluminação e ambiente** | Pouca iluminação, Poste apagado, Área deserta | roxo-acinzentado `#6C6A8E` | permanente até ser marcado como resolvido |

### 2.3 Camada de áreas escuras
- Trechos de rua com pouca iluminação (de `areas-escuras.json`) desenhados como **linhas grossas e semitransparentes em tom escuro** (`#3B3A55`, opacidade 0,45) por cima da rua. Áreas maiores aparecem como **polígonos sombreados**.
- Intensidade conforme o nível: "pouca" (mais claro) ou "muito escura" (mais escuro).
- Legenda: "🌑 Trecho com pouca iluminação · confirmado por 12 pessoas".
- Ao tocar: BottomSheet com o trecho, nº de confirmações, horários em que costuma estar escuro e os botões **"Ainda está escuro"** e **"Já foi consertado"**.

### 2.4 Camadas e modos (botão de camadas no canto do mapa)
- **Modo "Agora"** (padrão): só alertas ativos (como no Waze).
- **Modo "Histórico"**: ocorrências dos últimos 7 ou 30 dias, com **mapa de calor** de criminalidade.
- Toggles das camadas: Segurança · Trânsito · Iluminação/áreas escuras · Mapa de calor · Bairros (polígonos coloridos pelo nível de risco) · Minhas rotas.
- Filtro de horário: Qualquer, Manhã, Tarde, Noite, Madrugada.
- Agrupamento (cluster) com o número de alertas quando houver muitos próximos.

### 2.5 Card do alerta (ao tocar em um pino)
BottomSheet compacto, no estilo Waze:
- Ícone e tipo grandes ("Assalto em andamento"), endereço aproximado, distância de você e "reportado há 6 min por **Carla** (Colaboradora confiável)" ou "por um membro anônimo".
- Descrição curta (se houver) e foto opcional.
- Contadores: "👍 8 confirmaram · 👎 1 disse que não está mais lá".
- Botões grandes: **"Ainda está lá"** | **"Não está mais lá"**, **"Obrigado"** (agradecer quem reportou) e "Comentar".
- Regra: com 3 ou mais "não está mais lá" seguidos, o alerta some do modo Agora (status `resolvido`).
- Para assalto em andamento: um aviso fixo "Evite a área. Em emergência, ligue 190", com botão de ligação simulada.

### 2.6 "Ainda está lá?" (confirmação ao passar perto)
Como no Waze, quando a localização simulada do usuário passa a menos de 150 m de um alerta ativo, aparece um **toast/banner** no topo: "🌑 Pouca iluminação reportada aqui. Ainda está assim?" com os botões **Sim** | **Não** | ✕.
Na demo, inclua um botão no painel de camadas: **"Simular passar perto de um alerta"**.

### 2.7 Botão de reporte rápido (flutuante)
- Botão circular grande no canto inferior direito, com ícone de "+" ou de megafone, cor `primary`.
- Ao tocar, abre o **reporte rápido** (seção 4.1).

### 2.8 Barra de busca e rota segura
- Busca no topo: "Para onde você vai?" (bairros e ruas dos dados simulados).
- Ao escolher um destino → `/rede/rota-segura` (seção 5).

### 2.9 Alertas na sua rota
Botão **"Minhas rotas"**: destaca os alertas ativos a até 200 m das rotas frequentes do usuário, com o resumo "Na sua rota para casa: 1 acidente e 2 trechos escuros". Isso conecta o mapa ao agente: o agente usa esses alertas para aumentar a pontuação de risco quando o usuário passar por ali.

---

## 3. Visão Comunidade: o "LinkedIn da segurança"
Feed de publicações da comunidade:
- **Escopo**: "Perto de mim", "Bairros que sigo", "Toda a cidade".
- **Card de publicação**:
  - Avatar, nome (ou "Membro anônimo"), selo de reputação (ex.: "Colaborador confiável ✓") e bairro.
  - Chip da categoria e do tipo (com as mesmas cores do mapa), local e horário.
  - Texto e foto opcional (placeholder).
  - Ações: **"Confirmo"**, **"Útil"**, **"Comentar"**, **"Ver no mapa"** e **"Compartilhar"**.
  - Contadores e selo automático **"Confirmado pela comunidade"** com 5 ou mais confirmações.
- **Tipos de publicação**: alertas do mapa (os mesmos dados, mostrados em formato de feed), **dicas de segurança**, **alertas de região** ("Rua sem iluminação desde ontem") e **atualizações positivas** ("Postes consertados na Rua X", "Policiamento reforçado na praça Y"), para o feed não ficar só negativo.
- Comentários em BottomSheet.
- **Seguir bairros**: linha horizontal de bairros seguidos, com botão "+".
- **Moderação** (simulada): menu "…" com "Denunciar" e "Ocultar".

---

## 4. Reportar alerta

### 4.1 Reporte rápido (estilo Waze), o principal
BottomSheet que sobe do fundo, pensado para ser usado em **2 toques**:
1. **Grade de ícones grandes** (3 colunas), separados pelas 3 categorias: Segurança (Assalto, Assalto em andamento, Atividade suspeita, Assédio, Furto) · Trânsito (Acidente, Alagamento, Via interditada) · Iluminação (Pouca iluminação, Poste apagado, Área deserta).
2. Ao escolher, aparece uma tela mínima com: localização atual já preenchida ("Aqui · Rua Exemplo, Pina"), toggles opcionais (ex.: Acidente → "Tem feridos?"; Pouca iluminação → "Trecho inteiro" ou "Ponto específico"), campo opcional de comentário e toggle **"Anônimo"**. Botão grande **"Enviar alerta"**.
- Após enviar: animação curta, toast "Alerta enviado! Obrigado por cuidar da comunidade 💚 · +5 pontos" e o pino aparece **na hora** no mapa e no feed.
- Para **pouca iluminação**, permitir desenhar o trecho: o usuário toca no início e no fim da rua no mapa para marcar a linha.

### 4.2 Reporte completo (`/rede/reportar`)
Para relatos mais detalhados (ex.: um assalto que já aconteceu):
1. Tipo (mesma grade).
2. Onde: localização atual ou pino arrastável no mapa.
3. Quando: "Agora", "Há pouco" ou data e hora.
4. Detalhes: descrição (máx. 280 caracteres), foto (upload simulado), "Alguém se feriu?".
5. Publicar anonimamente (toggle).
- Avisos fixos: "Em caso de emergência, ligue 190" e "Registre também um boletim de ocorrência" (apenas informativo).

---

## 5. Rota segura (`/rede/rota-segura`)
- Origem (localização atual) e destino.
- Mostrar **2 opções lado a lado** no mapa:
  - **Mais rápida**: "18 min · passa por 2 trechos escuros e 1 alerta de assalto"
  - **Mais segura** (destaque `primary`): "22 min · evita áreas com alertas e trechos escuros"
- Cada opção com uma lista dos alertas no caminho (ícones).
- Botão **"Iniciar trajeto"**: modo de navegação simulado (o ponto do usuário anda pela rota), com **avisos de alerta à frente, como no Waze**: "⚠️ Trecho com pouca iluminação em 300 m", "🚗 Acidente reportado à frente".
- Toggle **"Avisar o agente sobre este trajeto"**: o agente passa a esperar essa rota e não gera um alerta de desvio.
- Botão "Compartilhar trajeto com amigos" (integra com a aba Amigos, Etapa 9).

---

## 6. Detalhe da região (`/rede/regiao/:id`)
- Cabeçalho: nome do bairro, `RiskIndicator`, índice de criminalidade (0 a 100) e tendência.
- **Agora no bairro**: contagem de alertas ativos por categoria ("2 alertas de segurança · 1 acidente · 5 trechos escuros").
- Resumo em linguagem simples: "Nos últimos 30 dias, Boa Viagem teve 14 relatos, a maioria de furtos de celular à noite, perto da orla. Há 5 trechos com pouca iluminação reportados."
- Gráfico de relatos por horário.
- Tipos mais comuns, horários de maior risco e **mapa das áreas escuras do bairro**.
- Dicas da comunidade e feed de relatos do bairro.
- Botões: "Seguir bairro", "Ver notícias do bairro" e "Reportar aqui".

## 7. Perfil público de membro (`/rede/membro/:id`)
- Avatar, nome, bairro e nível de reputação (barra + selo).
- Estatísticas: alertas enviados, confirmações recebidas, "obrigados" recebidos, dicas úteis.
- Selos: "Colaborador confiável", "Guardião do bairro", "Iluminador" (muitos reportes de áreas escuras confirmados), "Primeiro alerta".
- Publicações recentes e botão "Seguir".

### Regras de reputação (explicar no tooltip "Como funciona a reputação?")
- +5 por alerta enviado, +2 por confirmação recebida, +1 por "obrigado" ou "útil".
- −3 quando a maioria disser "não está mais lá" logo depois do envio (possível alerta falso); −10 se removido pela moderação.
- Alertas de quem tem mais reputação têm mais peso no nível de risco e aparecem com mais destaque.

---

## Critérios de aceite
- [ ] Mapa com os 3 tipos de alerta (segurança, trânsito, iluminação), com ícones no estilo Waze e cores por categoria.
- [ ] Camada de áreas escuras desenhada sobre as ruas.
- [ ] Modos "Agora" e "Histórico", com mapa de calor e filtros.
- [ ] Card do alerta com "Ainda está lá / Não está mais lá" e a regra de expiração funcionando.
- [ ] Banner "Ainda está lá?" ao simular passar perto de um alerta.
- [ ] Reporte rápido em 2 toques, incluindo marcar um trecho escuro, com o alerta aparecendo na hora.
- [ ] Rota segura com comparação, navegação simulada e avisos de alerta à frente.
- [ ] Feed da comunidade, detalhe da região e perfil público com reputação.
- [ ] Visual minimalista: muitos alertas não podem deixar o mapa assustador ou poluído. Use cluster, cores suaves e linguagem calma.
- [ ] Prints em `docs/telas/rede/`.
