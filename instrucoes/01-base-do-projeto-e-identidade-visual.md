# Etapa 1/11 — Base do projeto, identidade visual e dados simulados

> **Contexto geral (leia antes de começar):**
> Estamos construindo o **Guardião**, um protótipo de aplicativo de segurança pessoal. A ideia completa do app:
> - Na primeira abertura, o usuário **configura o app e conecta seus aplicativos** (WhatsApp, Uber, Waze, Google Maps, Google Agenda, localização etc.), dando acesso aos dados que quiser.
> - A partir disso, um **agente de IA roda em segundo plano** aprendendo hábitos, compromissos e rotas do usuário.
> - Se houver uma **mudança brusca de rota ou rotina**, o agente reage em **cascata**: primeiro envia notificação; sem resposta, a IA **liga** para o usuário; sem resposta de novo, aciona **contatos de segurança e emergência**.
> - O app também tem uma **rede social de segurança** (como um "LinkedIn da segurança"), onde usuários reportam assaltos e lugares perigosos e veem feedback por região.
> - Um **mapa colaborativo, no estilo do Waze**, alimentado pela própria comunidade com alertas de **crimes e assaltos, acidentes e áreas escuras/com pouca iluminação**.
> - Uma tela de **notícias por bairro**, mostrando a criminalidade de cada região.
> - Um **chat com o agente**, que só responde sobre segurança (ex.: "como está a criminalidade no Pina?") e tem um **modo disfarce**: se pelo áudio perceber que o usuário está "falando com a mãe", o agente passa a responder com **voz feminina, fingindo ser a mãe**, para disfarçar um pedido de ajuda.
> - Uma aba de **amigos**, para ver a localização de amigos adicionados, com o recurso **"Estamos juntos"**: um raio em volta do grupo que está no mesmo lugar; se alguém sair do raio, os outros são notificados.
>
> **Nesta fase o agente NÃO precisa funcionar de verdade.** O foco é ter as telas prontas, navegáveis, com dados simulados, e explicar como o agente funcionaria.
>
> O projeto será feito em **11 etapas**, uma por vez. **Esta é a Etapa 1**: criar a base sobre a qual todas as próximas telas serão construídas. Não implemente as telas finais ainda, apenas a estrutura, os componentes visuais, os dados simulados e páginas provisórias.

---

## 1. Stack e configuração

- **React + TypeScript + Vite**
- **Tailwind CSS** para estilos
- **React Router** para navegação
- **Zustand** (ou Context API) para estado global, com persistência em `localStorage`
- **Leaflet + react-leaflet** com OpenStreetMap para mapas (não exige chave de API)
- **Lucide React** para ícones (traço fino)
- **Framer Motion** para animações suaves
- Fonte: **Nunito** (títulos) e **Inter** (textos), via Google Fonts

O projeto precisa rodar só com:
```
npm install
npm run dev
```

## 2. Estrutura de pastas

```
src/
  assets/            -> logo, ilustrações
  components/        -> componentes reutilizáveis (ver seção 4)
  data/              -> arquivos JSON com dados simulados (ver seção 6)
  pages/             -> uma pasta por tela
  store/             -> estado global (usuário, configurações, agente, alertas)
  theme/             -> cores, espaçamentos, tipografia
  services/          -> funções que leem os dados mockados (simulando uma API)
  routes.tsx
docs/
  telas/             -> prints das telas (serão adicionados nas próximas etapas)
```

A pasta `services/` deve ter funções como `getOcorrencias()`, `getNoticias(bairroId)`, `getRotina()`, que **simulam uma API**, retornando Promises com um pequeno atraso (300 a 600 ms). Assim, depois, será fácil trocar pelos dados reais.

## 3. Identidade visual

O app precisa transmitir **acolhimento, calma e segurança**. Visual **minimalista**, com bastante espaço em branco, sem excesso de informação na tela.

### Paleta (criar como tokens no Tailwind e em `src/theme`)
| Token | Cor | Uso |
|---|---|---|
| `primary` | `#3A8E8C` (verde-azulado) | botões principais, status "tudo certo" |
| `primary-soft` | `#E3F1F0` | fundos de cards de destaque |
| `secondary` | `#5B7DB1` (azul calmo) | links, elementos informativos |
| `background` | `#F7F5F2` (off-white quente) | fundo geral |
| `surface` | `#FFFFFF` | cards |
| `text` | `#2F3437` | texto principal |
| `text-muted` | `#7A8085` | textos secundários |
| `warning` | `#E07A5F` (coral suave) | alertas, desvio de rotina |
| `warning-soft` | `#FBEAE5` | fundo de alertas |
| `danger` | `#C8553D` | **somente** na etapa final de emergência e no botão de pânico |
| `risk-low` / `risk-mid` / `risk-high` | `#7FB685` / `#F2C14E` / `#E07A5F` | níveis de risco de bairros |

### Regras de estilo
- Cantos arredondados: cards `rounded-2xl`, botões `rounded-full` ou `rounded-xl`.
- Sombras leves (`shadow-sm`), nunca pesadas.
- Espaçamento generoso (padding mínimo de 16px nas telas).
- Animações suaves e curtas (200 a 300 ms), sem nada brusco.
- Textos com tom acolhedor: "Estamos com você", "Tudo certo por aqui", "Conte com a gente". **Nunca alarmista.**
- Acessibilidade: contraste AA, áreas de toque de no mínimo 44px, textos de no mínimo 14px.

### Logo provisória
Criar um logo simples em SVG: um escudo arredondado com um coração ou um ponto de localização dentro, na cor `primary`, com o nome **Guardião** ao lado.

## 4. Componentes reutilizáveis (criar em `src/components`)

- `PhoneFrame`: no computador, exibe o app dentro de uma moldura de celular centralizada (cerca de 390x844). No celular, ocupa a tela inteira.
- `Button`: variantes `primary`, `secondary`, `ghost`, `warning`, `danger`, com tamanhos `sm`, `md` e `lg` e estado de carregamento.
- `Card`: com variantes `default`, `highlight` (fundo `primary-soft`) e `alert` (fundo `warning-soft`).
- `Badge` / `Chip`: para tipos de ocorrência e níveis de risco.
- `Toggle` (switch), `Input`, `TextArea`, `Select`, `Slider`, `Checkbox`.
- `Header`: título da tela, botão de voltar opcional e ação à direita opcional.
- `BottomNav`: barra inferior com 5 abas (ver seção 5).
- `Avatar`: iniciais ou foto.
- `EmptyState`: ícone, texto e ação, para listas vazias.
- `Toast`: mensagens rápidas de confirmação.
- `Modal` / `BottomSheet`: painel que sobe de baixo.
- `RiskIndicator`: bolinha ou barra colorida com o rótulo "Baixo", "Médio" ou "Alto".
- `ProgressSteps`: barra de progresso com etapas (será usada no onboarding).

Crie uma página escondida `/componentes` que mostra todos os componentes, para conferência visual.

## 5. Navegação e rotas

Criar as rotas abaixo, cada uma com uma **página provisória** (só o título e "Em construção"):

| Rota | Tela | Etapa em que será feita |
|---|---|---|
| `/onboarding/*` | Configuração inicial | 2 |
| `/inicio` | Início (painel) | 3 |
| `/rede` | Rede: mapa colaborativo + comunidade + notícias | 4 |
| `/rede/regiao/:id` | Detalhe da região | 4 |
| `/rede/reportar` | Reportar alerta/ocorrência | 4 |
| `/rede/rota-segura` | Rota segura (navegação) | 4 |
| `/noticias` | Notícias por bairro (aberta como aba dentro da Rede) | 5 |
| `/agente` | Agente (rotina aprendida) | 6 |
| `/agente/como-funciona` | Como funciona | 6 |
| `/cascata` | Simulação da cascata | 7 |
| `/chat` | Chat com o agente | 8 |
| `/chat/disfarce` | Modo disfarce (chamada com a "mãe") | 8 |
| `/amigos` | Amigos (mapa e lista) | 9 |
| `/amigos/estamos-juntos/:id` | Sessão "Estamos juntos" | 9 |
| `/perfil` | Perfil e configurações | 10 |

Regras:
- Se `onboardingConcluido` for `false` no estado global, qualquer rota redireciona para `/onboarding`.
- A `BottomNav` tem 5 abas: **Início** (casa), **Mapa** (mapa, abre `/rede`), **Chat** (balão de conversa, no **centro e em destaque**, como um botão circular maior na cor `primary`), **Amigos** (pessoas) e **Perfil** (usuário).
- **Notícias** fica como aba interna da tela Rede (Mapa | Comunidade | Notícias). **Agente** é acessado pelo card de status do Início e pelo Perfil.

## 6. Dados simulados (criar em `src/data`)

Cidade de exemplo: **Recife – PE**, com coordenadas reais aproximadas.

1. `bairros.json`: 10 bairros (ex.: Boa Viagem, Casa Forte, Graças, Boa Vista, Santo Amaro, Pina, Madalena, Várzea, Espinheiro, Imbiribeira). Campos: `id`, `nome`, `lat`, `lng`, `nivelRisco` (baixo/medio/alto), `indiceCriminalidade` (0 a 100), `tendencia` (subindo/estavel/caindo), `tiposMaisComuns`.
2. `ocorrencias.json`: **80 alertas** da comunidade, espalhados pelos bairros, no estilo do Waze. Campos: `id`, `categoria` (seguranca | transito | iluminacao), `tipo` (ver lista abaixo), `descricao`, `lat`, `lng`, `bairroId`, `dataHora` (mistura de alertas das últimas horas e dos últimos 30 dias), `expiraEm` (ou `null` para alertas permanentes), `status` (ativo | expirado | resolvido), `autorId` ou `anonimo: true`, `confirmacoes` ("ainda está lá"), `negacoes` ("não está mais lá"), `uteis`, `comentarios`.
   - Tipos de **segurança**: `assalto`, `assalto_em_andamento`, `tentativa_de_assalto`, `furto`, `assedio`, `atividade_suspeita`.
   - Tipos de **trânsito**: `acidente`, `alagamento`, `via_interditada`.
   - Tipos de **iluminação/ambiente**: `pouca_iluminacao`, `poste_apagado`, `area_deserta`.
   - Inclua também `areas-escuras.json`: 15 trechos de rua (polylines) ou pequenas áreas (polígonos) marcados como escuros/com pouca iluminação, com `nivel` (pouca | muito_escura) e `confirmacoes`.
3. `usuarios-comunidade.json`: 15 perfis fictícios. Campos: `id`, `nome`, `bairro`, `reputacao` (0 a 100), `relatosFeitos`, `selo` (ex.: "Colaborador confiável").
4. `noticias.json`: 20 notícias **fictícias** (deixar claro no campo `fonte` que é exemplo). Campos: `id`, `bairroId`, `titulo`, `resumo`, `fonte`, `data`, `categoria`.
5. `usuario.json`: o usuário da demonstração (nome "Ana", foto opcional, bairro de casa, trabalho).
6. `rotina.json`: rotina semanal da Ana, com locais habituais (casa, trabalho, academia, faculdade), horários típicos por dia da semana e trajetos.
7. `rotas.json`: 3 a 4 rotas frequentes, como lista de coordenadas (polylines), meio de transporte e horário habitual.
8. `apps-conectaveis.json`: lista dos apps do onboarding (detalhes na Etapa 2).
9. `alertas.json`: 4 alertas passados (ex.: "Rota diferente às 19h, resolvido na notificação").
10. `amigos.json`: 8 amigos fictícios. Campos: `id`, `nome`, `foto` (ou iniciais), `lat`, `lng`, `ultimaAtualizacao`, `bateria`, `compartilhando` (sempre | temporario | pausado), `status` (em_casa | em_movimento | no_trabalho | offline), `bairro`. Inclua também 2 pedidos de amizade pendentes.
11. `chat-respostas.json`: base de respostas simuladas do chat (intenções, palavras-chave e modelos de resposta). Detalhes na Etapa 8.

## 7. Estado global (store)

Criar um store com (persistido em `localStorage`):
- `onboardingConcluido: boolean`
- `usuario` (nome, telefone, foto)
- `appsConectados: string[]`
- `contatosSeguranca: Contato[]`
- `configCascata` (tempos entre etapas, canais)
- `palavraSeguranca`, `palavraCoacao`
- `statusAgente`: "aprendendo" | "ativo" | "pausado"
- `alertas: Alerta[]`
- `relatosDoUsuario: Ocorrencia[]`
- `amigos: Amigo[]`, `pedidosAmizade`, `compartilhamentoLocalizacao` (sempre | temporario | pausado)
- `sessoesEstamosJuntos: Sessao[]` (grupo, centro, raio, membros, status)
- `conversaChat: Mensagem[]`, `configDisfarce` (persona, nome, voz, frase-gatilho)
- Ação `resetarTudo()` para recomeçar a demonstração.

## 8. README

Crie um `README.md` em português, escrito para **quem nunca programou**:
1. O que é o projeto (2 parágrafos).
2. Como instalar o Node.js, passo a passo, com link oficial (Windows e Mac).
3. Como baixar o projeto, abrir o terminal na pasta e rodar `npm install` e depois `npm run dev`.
4. Como abrir no navegador e como ver em modo celular.
5. Como resetar a demonstração.
6. Explicação simples das pastas.

## 9. Critérios de aceite

- [ ] `npm install` e `npm run dev` funcionam sem erros.
- [ ] Moldura de celular aparecendo no computador.
- [ ] Página `/componentes` mostrando todos os componentes com a paleta correta.
- [ ] Todas as rotas existem com página provisória, e a `BottomNav` funciona.
- [ ] Redirecionamento para o onboarding funcionando.
- [ ] Todos os JSONs criados, com dados coerentes e coordenadas dentro de Recife.
- [ ] Funções de `services/` retornando os dados com atraso simulado.
- [ ] README para leigos.
