# Etapa 5/11 — Notícias por bairro

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal com um agente de IA reativo (aprende a rotina com os apps conectados e reage em cascata a mudanças bruscas), uma rede social de segurança e uma tela de **notícias por bairro**. O objetivo das notícias é que o usuário saiba **como está a criminalidade em cada bairro** e, a partir disso, **evite lugares perigosos**. Esses dados também ajudam o agente a avaliar o risco de uma situação.
>
> **Módulos do app (para referência):** onboarding com conexão de apps · Início · Mapa colaborativo estilo Waze (crimes, assaltos, acidentes e áreas escuras reportados pela comunidade) + feed da comunidade + notícias por bairro · Agente (rotina aprendida) · Cascata de segurança · Chat com o agente (só sobre segurança, com modo disfarce em que a IA finge ser a mãe com voz feminina) · Amigos (localização de amigos e "Estamos juntos") · Perfil. A barra inferior tem: Início, Mapa, Chat (central), Amigos, Perfil.
>
> **Já foi feito:** Etapas 1 a 4 (base, onboarding, Início, Rede com mapa colaborativo).
>
> **Esta etapa:** construir a visão **Notícias**, que aparece como a **terceira aba interna da tela Rede** (Mapa | Comunidade | **Notícias**), e o **detalhe da notícia** (`/noticias/:id`). A rota `/noticias` deve abrir a tela Rede já com a aba Notícias selecionada. No painel do bairro, mostre também os **alertas ativos do mapa colaborativo** naquele bairro (segurança, trânsito e trechos escuros), com o link "Ver no mapa".
>
> Use os componentes, o tema e os dados existentes (`noticias.json`, `bairros.json`, `ocorrencias.json`). Amplie `noticias.json` para **30 notícias fictícias** se preciso. **Todas devem ser claramente marcadas como exemplos.**

---

## 1. Tela Notícias (`/noticias`)

### 1.1 Seletor de bairro (topo)
- Chip com o bairro selecionado (padrão: bairro atual do usuário) e ícone de troca.
- Ao tocar: `BottomSheet` com busca e lista de bairros, mostrando o `RiskIndicator` de cada um. Seções: "Perto de você", "Bairros que você frequenta" (vindos da rotina aprendida pelo agente) e "Todos".
- Se vier o parâmetro `?bairro=id` na URL, abrir já com aquele bairro.

### 1.2 Painel do bairro (card de destaque)
- Nome do bairro e nível de risco grande (cor suave, nunca alarmista).
- **Índice de criminalidade** (0 a 100) com uma barra.
- **Tendência dos últimos 30 dias**: seta + texto ("↓ 12% menos ocorrências que no mês passado").
- **Mini gráfico de linha** com as ocorrências das últimas 8 semanas.
- **Tipos mais comuns** (3 chips com porcentagem).
- **Horários de maior risco** (ex.: "19h–23h").
- Linha pequena: "Baseado em notícias e em 34 relatos da comunidade".

### 1.3 Bloco "Para você" (personalizado pelo agente)
Card que liga as notícias à rotina do usuário:
- "Você passa por **Boa Viagem** todos os dias às 18h. Houve 3 ocorrências nesse horário esta semana."
- Sugestão: "Considere a rota pela Av. Domingos Ferreira, com menos relatos" (botão "Ver no mapa" → `/rede` com a rota sugerida).
- Se o bairro selecionado não fizer parte da rotina, ocultar o bloco.

### 1.4 Filtros
Chips: **Todas**, **Notícias** (fontes jornalísticas), **Comunidade** (relatos mais relevantes), **Segurança pública** (ações de policiamento, iluminação etc.), **Positivas**.

### 1.5 Lista de notícias
Card de notícia:
- Selo do tipo: **"Notícia"** (azul `secondary`) ou **"Relato da comunidade"** (verde `primary`), para nunca confundir as duas coisas.
- Título (máx. 2 linhas), resumo (máx. 3 linhas), fonte (ex.: "Jornal Exemplo") e data relativa.
- Imagem placeholder neutra (opcional).
- Ícone de salvar (favoritar).
- Ordenação: "Mais recentes" | "Mais relevantes".

### 1.6 Comparar bairros (link no final do painel)
- Abre um `BottomSheet` para escolher até 3 bairros e mostra uma tabela simples: índice, tendência, tipo mais comum e horário de risco.
- Útil para quem vai se mudar ou escolher um caminho.

### 1.7 Alertas de notícias (toggle no topo direito, ícone de sino)
- "Receber alertas de notícias dos bairros que frequento". Salvo no store.

## 2. Detalhe da notícia (`/noticias/:id`)
- Selo de tipo, título, fonte, data e bairro.
- Texto completo (fictício, 3 a 4 parágrafos curtos).
- Faixa no topo: **"Conteúdo de exemplo para demonstração"**.
- Mini-mapa com o local aproximado.
- "Relatos da comunidade próximos" (3 cards do feed da Rede).
- Botões: "Ver bairro no mapa", "Compartilhar" e "Salvar".

## 3. Estados
- Carregando: skeletons dos cards.
- Sem notícias no filtro: `EmptyState` acolhedor ("Nenhuma notícia por aqui. Boa notícia! 🌿").
- Erro simulado: mensagem e botão "Tentar novamente".

---

## Critérios de aceite
- [ ] Seletor de bairro com busca e seções, incluindo "Bairros que você frequenta".
- [ ] Painel do bairro com índice, tendência, gráfico, tipos e horários.
- [ ] Bloco "Para você" conectado à rotina do usuário.
- [ ] Filtros, ordenação e diferenciação clara entre "Notícia" e "Relato da comunidade".
- [ ] Comparação de bairros.
- [ ] Detalhe da notícia completo.
- [ ] Todas as notícias marcadas como exemplo.
- [ ] Prints em `docs/telas/noticias/`.
