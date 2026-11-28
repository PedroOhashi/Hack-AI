# Etapa 2/11 — Onboarding: configuração inicial e conexão dos aplicativos

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal com um agente de IA que roda em segundo plano, aprende a rotina do usuário e reage em cascata (notificação → ligação da IA → contatos e emergência) quando há mudança brusca de rota ou rotina. O app também tem uma rede social de segurança e notícias por bairro.
>
> **Módulos do app (para referência):** onboarding com conexão de apps · Início · Mapa colaborativo estilo Waze (crimes, assaltos, acidentes e áreas escuras reportados pela comunidade) + feed da comunidade + notícias por bairro · Agente (rotina aprendida) · Cascata de segurança · Chat com o agente (só sobre segurança, com modo disfarce em que a IA finge ser a mãe com voz feminina) · Amigos (localização de amigos e "Estamos juntos") · Perfil. A barra inferior tem: Início, Mapa, Chat (central), Amigos, Perfil.
>
> **Já foi feito (Etapa 1):** base do projeto (React + TS + Vite + Tailwind), identidade visual (`src/theme`), componentes (`src/components`), rotas, store global e dados simulados (`src/data`).
>
> **Esta etapa:** construir o **onboarding completo** (rota `/onboarding/*`). É a **primeira coisa que o usuário vê** ao abrir o app. É aqui que ele **conecta os aplicativos e fornece os dados** em que o agente de IA vai se basear. É a etapa mais importante para explicar a proposta do produto.
>
> Use os componentes e as cores já existentes. Não altere outras telas.

---

## Conceito central desta etapa

O Guardião só funciona porque **o próprio usuário escolhe fornecer seus dados**, conectando o agente aos aplicativos que já usa. Cada app conectado alimenta o agente com um tipo de informação:

| App | O que o agente aprende com ele | Como a conexão funcionaria na versão real |
|---|---|---|
| **Localização do celular** | posição em tempo real, locais onde a pessoa passa mais tempo, horários | permissão de localização "sempre" do sistema |
| **Google Maps** | histórico de lugares e trajetos (linha do tempo) | login com Google (OAuth), autorizando o acesso |
| **Waze** | rotas favoritas, endereço de casa e trabalho, trajetos frequentes | login na conta Waze/Google |
| **Uber / 99** | viagens frequentes, origens e destinos, horários, viagem em andamento | login na conta, autorizando o histórico de viagens |
| **Google Agenda** | compromissos, local e horário em que a pessoa deveria estar | login com Google (OAuth) |
| **WhatsApp** | canal para **enviar alertas e localização aos contatos de segurança** e sinais de atividade (a pessoa está usando o celular?) | permissão de acesso às notificações e envio de mensagens pelo app |
| **Smartwatch / Saúde** (opcional) | batimentos, detecção de queda, movimento | permissão do app de saúde (Apple Saúde / Google Fit) |
| **Contatos do celular** | facilitar o cadastro dos contatos de segurança | permissão de contatos |

**No protótipo, todas as conexões são simuladas**, mas a experiência deve parecer real: tela de autorização, carregamento e resumo do que foi "importado".

---

## Estrutura do fluxo

Barra de progresso (`ProgressSteps`) no topo com **9 passos**. Botão "Voltar" em todos os passos, a partir do 2. Transições de tela suaves (slide lateral). O progresso parcial fica salvo no store: se o usuário fechar o app, ele retoma do mesmo passo.

### Passo 1 — Boas-vindas (`/onboarding/boas-vindas`)
- Logo grande centralizado, com uma animação leve (escudo "respirando").
- Título: **"Olá! Eu sou o Guardião."**
- Subtítulo: "Vou aprender sua rotina para cuidar de você nos momentos em que algo sair do normal."
- Ilustração acolhedora (pessoa caminhando com um escudo suave ao redor; pode ser SVG simples).
- Botão primário: **"Começar"**.
- Link pequeno: "Já tenho conta" (pode só mostrar um toast "Em breve").

### Passo 2 — Como o Guardião te protege (`/onboarding/como-funciona`)
Carrossel de 3 cards, deslizáveis, com indicadores de página:
1. **"Um agente que aprende com você"**: conecte seus apps; a IA entende seus horários, rotas e lugares de costume.
2. **"Uma rede que cuida de todos"**: veja e reporte locais perigosos com outras pessoas da sua região.
3. **"Ação quando você mais precisa"**: se algo mudar bruscamente, eu te aviso, te ligo e, se você não responder, aciono quem você confia.

Mostrar no card 3 um mini diagrama da cascata: 🔔 Notificação → 📞 Ligação da IA → 🚨 Contatos e emergência.
Botão: **"Entendi, continuar"**.

### Passo 3 — Seus dados, suas regras (`/onboarding/privacidade`)
Tela de consentimento clara e curta, **não** um texto jurídico longo:
- Título: "Seus dados, suas regras"
- 4 itens com ícone:
  - "Você escolhe quais apps conectar e pode desconectar quando quiser."
  - "Seus dados são usados apenas para sua segurança, nunca vendidos."
  - "Você pode ver tudo o que o agente aprendeu sobre você."
  - "Você pode apagar todos os seus dados a qualquer momento."
- Link "Ler termos completos" abre um `BottomSheet` com um texto de exemplo em conformidade com a LGPD.
- Checkbox obrigatório: "Li e concordo em compartilhar os dados que eu escolher com o Guardião."
- Botão "Continuar" desabilitado até marcar o checkbox.

### Passo 4 — Sobre você (`/onboarding/perfil`)
- Nome (obrigatório), telefone (obrigatório, com máscara brasileira), foto (opcional).
- Endereço de casa e de trabalho/estudo (opcionais, com texto: "Isso ajuda o agente a aprender mais rápido").

### Passo 5 — Conectar seus aplicativos (`/onboarding/conectar-apps`) ⭐ PRINCIPAL
- Título: **"Conecte seus aplicativos"**
- Subtítulo: "Quanto mais informações você compartilhar, melhor o agente entende sua rotina. Tudo é opcional."
- Lista de cards, um por app (use os dados de `apps-conectaveis.json`; atualize o JSON com os campos abaixo se preciso). Cada card tem:
  - ícone do app (genérico, **não** use logos oficiais; use ícones Lucide e cores neutras com o nome escrito);
  - nome do app;
  - uma linha do que o agente aprende ("Rotas e destinos frequentes");
  - botão **"Conectar"**.
- Ao tocar em **Conectar**, abre a **tela de autorização simulada** (`BottomSheet` ou tela cheia):
  - "O **Guardião** quer acessar sua conta do **[App]**"
  - Lista do que será acessado (ex.: Uber → "Histórico de viagens", "Viagem em andamento", "Locais salvos").
  - Lista do que **não** será acessado (ex.: "Dados de pagamento").
  - Botões **"Autorizar"** e "Cancelar".
- Ao autorizar:
  1. Estado de carregamento: "Conectando ao [App]…" (1,5 s), depois "Analisando seus dados…" (1,5 s).
  2. O card vira **"Conectado ✓"** (fundo `primary-soft`) com um resumo do que foi "importado". Exemplos:
     - Waze: "3 rotas frequentes encontradas · Casa e trabalho identificados"
     - Uber: "42 viagens analisadas · Destino mais comum: Boa Viagem"
     - Google Agenda: "8 compromissos recorrentes encontrados"
     - Google Maps: "Linha do tempo dos últimos 90 dias importada"
     - Localização: "Monitoramento em segundo plano ativado"
     - WhatsApp: "Pronto para enviar alertas aos seus contatos"
  3. Opção "Desconectar" no card.
- No topo, um **medidor de "Conhecimento do agente"** (barra de 0 a 100%) que sobe a cada app conectado, com texto dinâmico:
  - 0 a 30%: "O agente ainda sabe pouco sobre você"
  - 30 a 70%: "Bom começo! O agente já entende parte da sua rotina"
  - 70 a 100%: "Ótimo! O agente terá uma visão completa da sua rotina"
- A **Localização do celular** é recomendada (selo "Recomendado"). Se o usuário tentar avançar sem ela, mostrar um aviso gentil explicando que, sem localização, o agente não consegue detectar mudanças de rota. Ele pode avançar mesmo assim.
- Botão "Continuar" (habilitado sempre) e "Pular por agora".
- Salvar `appsConectados` no store.

### Passo 6 — Contatos de segurança (`/onboarding/contatos`)
- Título: "Quem você quer que a gente avise?"
- Subtítulo: "Essas pessoas serão acionadas apenas se você não responder ao agente."
- Botão "Importar dos contatos do celular" (simulado: abre uma lista fictícia para selecionar) e botão "Adicionar manualmente".
- Formulário de contato: nome, telefone, relação (mãe, pai, parceiro(a), amigo(a), outro), canal preferido (WhatsApp, SMS, ligação).
- De 1 a 5 contatos, com reordenação por prioridade (arrastar ou setas). O contato 1 é acionado primeiro.
- Seção **"Serviços de emergência"** com toggles: Polícia (190), SAMU (192), Bombeiros (193). Texto explicativo: "Acionados apenas na última etapa, se nenhum contato confirmar que você está bem."
- Exigir no mínimo 1 contato para continuar.
- Seção opcional **"Convide seus amigos"**: "Com amigos no Guardião, vocês podem ver a localização uns dos outros e usar o 'Estamos juntos' quando saírem em grupo." Botões "Compartilhar convite" (gera um link/código fictício, ex.: `GUARD-4F7K`) e "Fazer isso depois". Os contatos de segurança e os amigos são listas **diferentes**: contatos são acionados em emergência; amigos compartilham localização no dia a dia.

### Passo 7 — Como o agente deve agir (`/onboarding/cascata`)
- Título: "Como devo agir se algo mudar?"
- Diagrama vertical da cascata, com 3 etapas editáveis:
  1. **🔔 Notificação**: "Te envio uma notificação perguntando se está tudo bem." Seletor: esperar resposta por **1, 2, 5 ou 10 min**.
  2. **📞 Ligação da IA**: "Uma IA te liga e pede sua palavra de segurança." Seletor: esperar por **2, 3, 5 min**. Toggle: tentar ligar 2 vezes.
  3. **🚨 Acionar segurança**: "Envio sua localização em tempo real para seus contatos e, se configurado, aciono a emergência." Checkboxes: enviar localização, enviar áudio ambiente (simulado), acionar serviços de emergência.
- Seção **"Sensibilidade do agente"**: slider com 3 níveis (Tranquilo / Equilibrado / Atento) e explicação de cada um ("Atento: reage a pequenas mudanças de rota").
- **Horários silenciosos** (opcional): ex.: "Não me notificar entre 23h e 6h, a não ser que eu esteja fora de casa".
- Salvar em `configCascata`.

### Passo 8 — Palavra de segurança (`/onboarding/palavra`)
- **Palavra de segurança**: usada para confirmar que está bem quando a IA ligar. Campo de texto + confirmação, com dica: "Escolha algo fácil de lembrar e difícil de adivinhar".
- **Palavra de coação** (opcional, com explicação): "Se você estiver sendo forçado(a) a dizer que está bem, use esta palavra. Vou parecer encerrar o alerta, mas avisarei seus contatos em silêncio."
- As duas palavras precisam ser diferentes.
- **Modo disfarce do chat** (card abaixo das palavras, opcional mas recomendado):
  - Explicação: "Se você estiver em perigo e não puder falar abertamente, finja que está ligando para alguém de confiança. Eu vou entender e responder como essa pessoa, com a voz dela."
  - **Quem devo imitar?** Mãe (padrão), Pai, Irmã, Amiga, Parceiro(a).
  - **Como você chama essa pessoa?** (ex.: "mãe", "mainha", "Dona Fátima"). O agente usa isso para reconhecer o gatilho no áudio.
  - **Voz**: feminina (padrão para mãe/irmã/amiga) ou masculina, com botão **"Ouvir exemplo"** (usa a Web Speech API para falar "Oi, filha! Tudo bem? Onde você está?").
  - **Frase de socorro disfarçada** (opcional): uma frase que, dita durante o disfarce, aciona a cascata em silêncio (ex.: "Esqueci a chave do portão"). Sugestões prontas para escolher.
  - Salvar em `configDisfarce`.

### Passo 9 — Pronto! Período de aprendizado (`/onboarding/concluido`)
- Animação de conclusão (check desenhando).
- Título: "Tudo pronto, [Nome]!"
- Texto: "Nos próximos **7 dias** vou observar sua rotina para aprender o que é normal para você. Durante esse período, só vou agir se você apertar o botão de pânico."
- Resumo da configuração: apps conectados (ícones), nº de contatos, tempos da cascata.
- **Permissões do sistema** (simuladas), com botões "Permitir": Notificações, Localização sempre, Chamadas, Rodar em segundo plano.
- Botão: **"Ir para o início"**. Define `onboardingConcluido = true` e `statusAgente = "aprendendo"`, e navega para `/inicio`.
- Para a demonstração: link discreto **"Pular aprendizado (modo demonstração)"**, que define `statusAgente = "ativo"`.

---

## Critérios de aceite
- [ ] Os 9 passos navegáveis, com barra de progresso e botão voltar.
- [ ] Progresso salvo: ao recarregar, retoma do passo em que parou.
- [ ] Conexão de apps com tela de autorização, carregamento e resumo do que foi importado.
- [ ] Medidor de "conhecimento do agente" funcionando.
- [ ] Validações: consentimento, nome/telefone, mínimo de 1 contato, palavras diferentes.
- [ ] Todas as escolhas salvas no store e persistidas.
- [ ] Visual minimalista e acolhedor, seguindo a Etapa 1.
- [ ] Prints de cada passo em `docs/telas/onboarding/`.
