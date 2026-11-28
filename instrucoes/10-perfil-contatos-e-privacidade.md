# Etapa 10/11 — Perfil, contatos de segurança, apps conectados e privacidade

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal. O usuário conecta seus apps (localização, WhatsApp, Uber, 99, Waze, Google Maps, Google Agenda, smartwatch) para que um agente de IA aprenda sua rotina em segundo plano e reaja em cascata (notificação → ligação da IA → contatos e emergência) quando houver mudança brusca. O app também tem uma rede social de segurança e notícias por bairro.
>
> **Módulos do app (para referência):** onboarding com conexão de apps · Início · Mapa colaborativo estilo Waze (crimes, assaltos, acidentes e áreas escuras reportados pela comunidade) + feed da comunidade + notícias por bairro · Agente (rotina aprendida) · Cascata de segurança · Chat com o agente (só sobre segurança, com modo disfarce em que a IA finge ser a mãe com voz feminina) · Amigos (localização de amigos e "Estamos juntos") · Perfil. A barra inferior tem: Início, Mapa, Chat (central), Amigos, Perfil.
>
> **Já foi feito:** Etapas 1 a 9 (base, onboarding, Início, Rede/mapa colaborativo, Notícias, Agente, cascata, Chat com o agente e Amigos/"Estamos juntos").
>
> **Esta etapa:** construir a aba **Perfil** (`/perfil`) e suas subtelas. É onde o usuário **gerencia tudo o que configurou no onboarding**: dados pessoais, contatos de segurança, apps conectados, cascata, palavras de segurança e privacidade. Reaproveite os componentes e formulários do onboarding sempre que possível.

---

## 1. Tela Perfil (`/perfil`)
- **Cabeçalho**: avatar grande, nome, telefone e bairro. Botão "Editar perfil".
- **Card de reputação na comunidade**: nível, selo e nº de relatos, com link para o perfil público (`/rede/membro/me`).
- **Card resumo de proteção**: "Agente ativo · 5 apps conectados · 3 contatos de segurança · Cascata: 2 min → 3 min".
- **Lista de seções** (cada item com ícone, título, subtítulo e seta):
  1. Contatos de segurança: "3 contatos · Emergência 190 ativada"
  2. Aplicativos conectados: "5 de 8 conectados"
  3. Cascata de segurança: "Notificação 2 min · Ligação 3 min"
  4. Palavras de segurança: "Configuradas"
  5. Sensibilidade e horários: "Equilibrado"
  5a. **Meu agente** → `/agente` (a tela do Agente não tem aba na barra inferior; este é um dos acessos)
  5b. **Amigos e compartilhamento**: "Compartilhando com 5 amigos" (seção 7a)
  5c. **Chat e modo disfarce**: "Persona: Mãe · voz feminina" (seção 7b)
  6. Notificações
  7. Privacidade e dados
  8. Ajuda e "Como funciona"
  9. Sobre o Guardião
- **Rodapé**: "Refazer configuração inicial", **"Resetar demonstração"** (chama `resetarTudo()` com confirmação) e "Sair" (simulado).

## 2. Editar perfil (`/perfil/editar`)
- Foto, nome, telefone, e-mail, endereços de casa e trabalho/estudo.
- Informações para emergência (opcionais, explicando que só são enviadas aos contatos/serviços **durante um alerta**): tipo sanguíneo, alergias, condições de saúde relevantes, observações.
- Botão "Salvar" com toast de confirmação.

## 3. Contatos de segurança (`/perfil/contatos`)
- Lista ordenada por **prioridade** (arrastar para reordenar), com avatar, nome, relação, telefone, canal preferido e status:
  - "Confirmado" (o contato aceitou ser contato de segurança) ou "Convite pendente".
- Ações por contato: editar, remover, **"Enviar mensagem de teste"** (simulado: toast "Mensagem de teste enviada para Maria") e **"Reenviar convite"**.
- **Convite ao contato** (simulado): ao adicionar alguém, mostrar a prévia da mensagem enviada pelo WhatsApp: "A Ana adicionou você como contato de segurança no Guardião. Você só será avisado se ela precisar de ajuda." Mostrar um botão para simular "contato aceitou".
- **Serviços de emergência**: toggles para 190, 192 e 193, com a explicação de quando são acionados.
- Mínimo de 1 contato (bloquear a remoção do último, com mensagem gentil).

## 4. Aplicativos conectados (`/perfil/apps`)
- Lista de todos os apps (conectados e não conectados), reaproveitando o card e o fluxo de autorização da Etapa 2.
- Para cada app conectado:
  - "Conectado desde 12/11 · Última sincronização há 3 min"
  - **O que o agente usa deste app** (lista)
  - **Permissões detalhadas** com toggles individuais (ex.: Uber → "Histórico de viagens" ✓, "Viagem em andamento" ✓, "Locais salvos" ✗)
  - Botões "Sincronizar agora" (animação) e "Desconectar" (com confirmação explicando o impacto: "Sem o Waze, o agente terá menos informação sobre suas rotas").
- Medidor de "Conhecimento do agente" atualizado conforme conecta/desconecta.

## 5. Cascata de segurança (`/perfil/cascata`)
- Mesmo editor do Passo 7 do onboarding: tempos de cada etapa, tentar ligar 2 vezes, enviar localização, áudio ambiente, acionar emergência.
- **Pré-visualização** da linha do tempo com os tempos escolhidos: "Se você não responder, seus contatos serão avisados em **5 minutos**."
- Botão **"Testar minha cascata"** → `/cascata` (modo demonstração).

## 6. Palavras de segurança (`/perfil/palavras`)
- Alterar a palavra de segurança e a de coação (exigir a palavra atual para alterar).
- Mostrar/ocultar com o ícone de olho.
- Explicação clara de cada uma, com um exemplo de uso.
- Botão "Praticar": simula a ligação da IA só para treinar a palavra (sem acionar contatos).

## 7. Sensibilidade e horários (`/perfil/sensibilidade`)
- Slider: Tranquilo / Equilibrado / Atento, com a descrição do que muda em cada um (ex.: tolerância de desvio de rota de 1 km, 500 m e 200 m; tempo parado em local desconhecido de 60, 30 e 15 min).
- Horários silenciosos.
- **Locais seguros** (lista, vinda da aba Lugares do Agente).
- **Mudanças planejadas** (lista de avisos "Vou sair da rotina" ativos e agendados, com opção de cancelar).
- Modo viagem.

## 7a. Amigos e compartilhamento (`/perfil/amigos`)
- Modo de compartilhamento padrão (sempre, temporário, só trajetos, pausado) e com quem.
- Lista de amigos com o que cada um pode ver, e "Remover".
- Meu código e QR code de convite.
- Padrões do "Estamos juntos": raio padrão, perguntar se estou bem ao sair do raio, acionar a cascata se eu não responder (toggle) e tempo de espera.
- "Avisar amigos próximos durante um alerta" (toggle, ligado por padrão).

## 7b. Chat e modo disfarce (`/perfil/disfarce`)
- Mesmo editor do onboarding: persona (mãe, pai, irmã, amiga, parceiro), apelido usado como gatilho, voz (com "Ouvir exemplo") e frase de socorro disfarçada.
- Toggle "Detectar disfarce automaticamente pelo áudio".
- Atalhos manuais (segurar o avatar, 3 toques no microfone), com explicação.
- Como responder por toques durante o disfarce (1 toque = sim, 2 = não) e o significado do indicador secreto.
- Botão **"Praticar o disfarce"**: abre o modo disfarce em modo de treino, sem acionar ninguém.
- "Apagar histórico do chat".

## 8. Notificações (`/perfil/notificacoes`)
Toggles: alertas do agente (não pode ser desativado enquanto o agente estiver ativo; mostrar o motivo), **alertas do mapa colaborativo na minha rota** (assaltos, acidentes, trechos escuros), **"Estamos juntos" (alguém saiu do raio)**, **amigos chegaram em casa**, relatos perto de mim, relatos nos bairros que sigo, notícias dos bairros que frequento, interações na comunidade (confirmações e comentários) e resumo semanal de segurança.

## 9. Privacidade e dados (`/perfil/privacidade`) ⭐
Tela muito importante para a confiança no produto:
- **Resumo visual**: "O Guardião guarda: localização (últimos 30 dias), rotina aprendida, 3 contatos, 5 apps conectados."
- **Ver meus dados**: lista por categoria (localização, rotina, rotas, alertas, relatos), com uma prévia de cada.
- **Retenção de dados**: seletor de quanto tempo guardar o histórico de localização (7, 30 ou 90 dias).
- **Processamento no aparelho** (toggle, simulado): "Analisar minha rotina no próprio celular sempre que possível".
- **Exportar meus dados**: gera e baixa um arquivo JSON com os dados do store (funcional).
- **Apagar histórico de localização** (com confirmação).
- **Apagar todos os meus dados e a conta**: confirmação dupla (digitar "APAGAR"). Executa `resetarTudo()` e volta ao onboarding.
- **Quem pode ver o quê**: contatos de segurança só veem sua localização durante um alerta; a comunidade só vê seus relatos (ou nada, se anônimos).
- Links: Termos de uso e Política de privacidade (textos de exemplo, LGPD).

## 10. Ajuda e Sobre
- Ajuda: perguntas frequentes em sanfona (ex.: "O agente gasta muita bateria?", "E se eu ficar sem internet?", "Meus contatos sabem onde estou o tempo todo?", "O que acontece se eu disparar o alerta sem querer?"), link para "Como funciona" e "Falar com o suporte" (simulado).
- Sobre: versão, missão do projeto e equipe (placeholder).

---

## Critérios de aceite
- [ ] Tela Perfil com cabeçalho, cards e todas as seções navegáveis.
- [ ] Contatos com reordenação, convite simulado, mensagem de teste e serviços de emergência.
- [ ] Apps conectados com permissões detalhadas, sincronizar e desconectar.
- [ ] Editores de cascata, palavras e sensibilidade salvando no store e refletindo nas outras telas.
- [ ] Seções "Meu agente", "Amigos e compartilhamento" e "Chat e modo disfarce" funcionando e refletindo nas telas correspondentes.
- [ ] Exportar dados (JSON) funcionando de verdade.
- [ ] Apagar tudo com confirmação dupla, voltando ao onboarding.
- [ ] Resetar demonstração funcionando.
- [ ] Prints em `docs/telas/perfil/`.
