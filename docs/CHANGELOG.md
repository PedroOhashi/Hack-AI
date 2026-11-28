# Changelog — Guardião

## Revisão final (Etapa 11)

### Corrigido na revisão
- **Lazy loading nas rotas**: todas as páginas internas (`/rede`, `/agente`, `/cascata`,
  `/chat`, `/amigos`, `/perfil` e subtelas) agora carregam sob demanda com `React.lazy` +
  `Suspense`. O bundle principal caiu de ~830 kB para ~585 kB (gzip: ~175 kB).
- **Favicon**: adicionado `public/favicon.svg` (logo do Guardião) — elimina o 404 que
  aparecia no console.
- **Console limpo**: varredura automatizada em 22 rotas sem nenhum erro de console.
- **Privacidade**: resumo de dados corrigido para refletir campos reais do store
  (lugares frequentes, descrição do relato, motivo do evento do agente).
- **Acessibilidade**: conferidos `aria-label` no botão Voltar, na navegação inferior e
  nos botões de ícone (reordenar contato, mostrar palavra, remover amigo).

### Verificado na revisão
- **Fluxos conectados**: novo contato alimenta a cascata; relato criado em "Reportar"
  aparece no mapa, no feed da comunidade e na região; app desconectado sai da aba
  Fontes do agente; "Apagar conversa" limpa o histórico real do chat.
- **Estados vazios**: contatos (zero contatos → pede para adicionar), sessões Estamos
  juntos, lista de amigos, publicações do membro.
- **Build de produção**: `npm run build` sem erros; instruções de publicação gratuita
  (Vercel) no README.

## Etapa 10 — Perfil, contatos e privacidade
- `/perfil`: hub com avatar, reputação (→ `/rede/membro/me`), resumo de proteção e
  12 seções; rodapé com "Refazer configuração inicial", "Resetar demonstração" e "Sair".
- Subtelas: **Editar** (com informações para emergência), **Contatos** (reordenar,
  convite com prévia e "simular aceite", mensagem de teste, toggles 190/192/193),
  **Apps** (gerenciar permissões por item, sincronizar, desconectar com aviso),
  **Cascata** (editores das etapas + prévia de tempo + "Testar minha cascata"),
  **Palavras** (exige palavra atual p/ alterar + treino simulado),
  **Sensibilidade** (slider com tolerâncias, horários silenciosos, locais seguros,
  mudanças planejadas, modo viagem), **Amigos** (compartilhamento padrão, código + QR,
  padrões Estamos juntos), **Disfarce** (persona/voz/frase, atalhos, "Praticar",
  limpar chat), **Notificações** (grupos de toggles; "Alertas do agente" travado),
  **Privacidade** (7 categorias de dados, retenção, processamento local,
  **exportação JSON funcional**, apagar localização/tudo com confirmação "APAGAR"),
  **Ajuda** (FAQ) e **Sobre**.
- `/rede/membro/me` — perfil próprio na comunidade (reputação, selos, relatos do usuário).
- Store: `status` de convite nos contatos, `notificacoes`, `retencaoDias`,
  `processamentoLocal`, `permissoesApps`, `preferenciasJuntos`, `deteccaoAuto` no
  disfarce e campos de emergência no usuário.

## Etapas anteriores (resumo)
- **Etapa 1**: base do projeto, design system, 12 JSONs de dados de Recife.
- **Etapa 2**: onboarding em 9 passos com conexão simulada de apps.
- **Etapa 3**: tela Início com status do agente, ações rápidas e botão de pânico (segurar 3 s).
- **Etapa 4**: mapa estilo Waze, comunidade, reporte, rota segura, detalhe de região/membro.
- **Etapa 5**: notícias por bairro + detalhe.
- **Etapa 6**: tela do Agente (5 abas) + "Como funciona".
- **Etapa 7**: cascata completa (máquina de estados, ligação com voz, painel do apresentador).
- **Etapa 8**: chat com motor de regras + modo disfarce.
- **Etapa 9**: amigos no mapa + "Estamos juntos" com geofence dinâmica.

### Correções de bugs registradas
- BottomSheet atrás do mapa (z-index vs. panes do Leaflet).
- Votos em toggle (confirmo/útil/"ainda está lá") — nunca contam duas vezes.
- Boas-vindas do chat duplicada pelo StrictMode.
- BottomNav escondida no modo disfarce.
- Mapa de /amigos com altura colapsada.
- Cluster do mapa e área escura abrem explicação do que significam.
