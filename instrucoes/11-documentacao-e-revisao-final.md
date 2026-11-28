# Etapa 11/11 — Documentação da arquitetura do agente e revisão final

> **Contexto:** Estamos construindo o **Guardião**, protótipo de app de segurança pessoal. Resumo da ideia:
> - Na primeira abertura, o usuário configura o app e **conecta os aplicativos que quiser** (localização, WhatsApp, Uber, 99, Waze, Google Maps, Google Agenda, smartwatch), fornecendo os dados para o agente.
> - Um **agente de IA reativo roda em segundo plano**, aprende hábitos, compromissos e rotas e, ao detectar mudança brusca, age em cascata: **notificação → ligação da IA → contatos de segurança e emergência**.
> - Uma **rede social de segurança** (estilo "LinkedIn da segurança") com relatos de assaltos e lugares perigosos por região.
> - Um **mapa colaborativo estilo Waze**, alimentado pela comunidade com alertas de crimes/assaltos, acidentes e áreas escuras.
> - **Notícias por bairro** com a criminalidade de cada região.
> - **Chat com o agente**, restrito a segurança, com **modo disfarce** (a IA detecta pelo áudio que o usuário finge falar com a mãe e responde com voz feminina, se passando por ela).
> - Aba **Amigos**, com localização de amigos e **"Estamos juntos"** (raio em volta do grupo; quem sair do raio gera notificação para os outros).
>
> **Já foi feito:** Etapas 1 a 10. Todas as telas estão prontas, com o agente simulado.
>
> **Esta etapa:** (1) escrever a **documentação técnica de como o agente funcionaria de verdade** e (2) fazer a **revisão final** de qualidade, consistência visual e da experiência de demonstração.

---

## Parte A — `docs/ARQUITETURA.md`

Escreva em português, com diagramas em **Mermaid**. Público: avaliadores, professores e possíveis desenvolvedores. Seções obrigatórias:

### A1. Visão geral
Diagrama da arquitetura com os componentes:
- **App mobile** (React Native ou nativo), com a interface e a coleta no aparelho.
- **Serviço em segundo plano** no celular: localização, sensores, leitura de notificações (com permissão).
- **Camada de integrações**: conectores com cada app.
- **Backend**: API, banco de dados, fila de eventos.
- **Motor de rotina** (aprendizado do padrão do usuário).
- **Motor de risco** (detecção de anomalias + pontuação).
- **Orquestrador da cascata** (máquina de estados).
- **Serviços de comunicação**: push, WhatsApp Business API, SMS, telefonia com voz de IA.
- **Rede da comunidade** (relatos, reputação, moderação) e **agregador de notícias**.

### A2. Integrações: como o usuário conecta cada app
Tabela por app, com: dado obtido, como o agente usa, **forma de conexão** e observações. Considere:
- **Localização do celular**: permissões de localização em segundo plano (Android: `ACCESS_BACKGROUND_LOCATION`; iOS: "Sempre"), geofencing e economia de bateria.
- **Google Agenda / Google Maps**: login com Google (OAuth 2.0) e as APIs disponíveis; para o histórico de locais, importação via Google Takeout autorizada pelo usuário, se a API não permitir.
- **Uber / 99**: login com a conta e APIs de parceiros, quando disponíveis; alternativas: leitura das notificações de viagem (Android) ou importação dos e-mails de recibo com a permissão do usuário.
- **Waze**: importação de casa, trabalho e favoritos; possibilidade de receber o trajeto via compartilhamento ("enviar ETA").
- **WhatsApp**: WhatsApp Business API para **enviar** alertas aos contatos; no Android, o Notification Listener (com a permissão do usuário) para identificar atividade.
- **Smartwatch / Saúde**: Apple HealthKit e Google Health Connect.
- Para cada integração, indicar o **nível de dificuldade** e se exige **aprovação do provedor**. Propor a ordem de implementação, do mais simples (localização + agenda) ao mais complexo.

### A3. Modelo de rotina
- Como transformar pontos de localização em **lugares** (clusterização, ex.: DBSCAN) e **trajetos**.
- Como criar o **padrão semanal** (horário × dia da semana × lugar), com o período de aprendizado de 7 dias e atualização contínua.
- Uso dos compromissos da agenda como "expectativas".

### A4. Motor de risco
- Lista de sinais (desvio de rota, tempo parado, compromisso perdido, inatividade do celular, desvio na viagem de Uber, queda no smartwatch, área com relatos recentes, horário).
- Fórmula de **pontuação de risco** (peso por sinal, com exemplo numérico) e limites por sensibilidade.
- Uma abordagem simples para começar (regras + pesos) e evolução futura (modelo de detecção de anomalias).
- Estratégias contra **alarmes falsos**: aprendizado, "vou sair da rotina", modo viagem, locais seguros, feedback "isso era normal".

### A5. Orquestrador da cascata
- Diagrama de estados (Mermaid `stateDiagram`) igual ao implementado na Etapa 7, incluindo `ALERTA_SILENCIOSO`.
- O que acontece em cada transição e os tempos configuráveis.
- Ligação da IA: serviço de telefonia + voz sintética + reconhecimento de fala, a verificação da palavra de segurança e da palavra de coação.
- O que fazer sem internet (fallback por SMS) e com o celular sem bateria (último local conhecido enviado aos contatos).
- Observação: o acionamento direto do 190/192/193 por um app depende de acordos com os órgãos públicos; propor alternativas (ligar para o contato orientar a emergência, botão de ligação rápida, integração com serviços de segurança privados).

### A6. Mapa colaborativo, rede da comunidade e notícias
- **Mapa estilo Waze**: modelo de dados dos alertas (categoria, tipo, posição, validade), regras de **expiração** por tipo, confirmação "ainda está lá / não está mais lá", como a reputação pesa nos alertas e como desenhar e armazenar trechos escuros (polylines). Como os alertas entram em tempo real (WebSockets ou push) e como alimentam o motor de risco e a rota segura (custo maior para trechos com alertas e áreas escuras no cálculo da rota).
- Possibilidade de cruzar áreas escuras reportadas com dados abertos de iluminação pública da prefeitura.
- Modelo de dados de relatos, confirmações, reputação e moderação (combate a relatos falsos).
- Cálculo do nível de risco do bairro (relatos ponderados por reputação + notícias + dados públicos de segurança, quando houver).
- Fontes de notícias possíveis (RSS de portais, dados abertos da Secretaria de Defesa Social) e classificação por bairro.

### A6b. Chat com o agente e modo disfarce
- Arquitetura do chat com um modelo de linguagem: prompt de sistema restrito a segurança (referenciar `docs/prompt-sistema-chat.md`), **ferramentas/funções** que o modelo pode chamar (consultar bairro, alertas próximos, rota segura, amigos, iniciar cascata) e uma camada de **classificação de escopo** antes do modelo, para recusar assuntos fora de segurança e reduzir o custo.
- Voz: reconhecimento de fala (speech-to-text), síntese de voz (text-to-speech) com vozes femininas/masculinas naturais e latência baixa para soar como uma ligação real.
- **Detecção do disfarce**: análise das primeiras falas (saudação + apelido da persona, ausência do nome do assistente) e evolução futura com um classificador de intenção. Discutir falsos positivos (o usuário realmente ligando para a mãe) e por que o disfarce é seguro mesmo nesse caso (só compartilha a localização com os contatos e pode ser encerrado com a despedida combinada).
- Diálogo da persona: roteiro guiado por estados (abertura → perguntas de sim/não → proteção social → escalada ou despedida), respostas por toque e gatilhos de escalada silenciosa.
- Requisitos de discrição: nenhuma notificação ou som do Guardião durante o disfarce.

### A6c. Amigos e "Estamos juntos"
- Compartilhamento de localização em tempo real entre amigos (consentimento mútuo, frequência de atualização x bateria).
- **Geofence dinâmica** do "Estamos juntos": cálculo do centro (fixo ou ponto médio do grupo), distância de cada membro (fórmula de Haversine), estado "saindo" (80% do raio), tolerância à imprecisão do GPS (exigir 2 leituras seguidas fora do raio antes de notificar) e o que fazer quando alguém fica sem sinal.
- Fluxo de notificações e integração com a cascata.

### A7. Privacidade, segurança e LGPD
- Base legal (consentimento), minimização, finalidade, direito de acesso, portabilidade e exclusão (já refletidos na tela de Privacidade).
- Criptografia em trânsito e em repouso, processamento no aparelho quando possível e retenção configurável.
- Riscos específicos (ex.: alguém com acesso ao celular da vítima) e mitigações (palavra de segurança para cancelar, palavra de coação).

### A8. Custos e roadmap
- Estimativa de alto nível dos itens mais caros (telefonia/voz por minuto, WhatsApp Business por mensagem, mapas, servidores).
- **Roadmap em 3 fases**:
  1. **MVP**: localização + agenda, regras simples de risco, cascata com push + SMS + ligação para contatos, rede da comunidade.
  2. **Fase 2**: ligação com voz de IA, chat com modelo de linguagem e modo disfarce, WhatsApp, Uber/Waze, notícias automatizadas, "Estamos juntos" com localização em tempo real.
  3. **Fase 3**: modelo de anomalias com IA, smartwatch, parcerias com órgãos de segurança e prefeituras (iluminação pública).

## Parte B — Atualizar o `README.md`
- Adicionar uma seção **"Roteiro de demonstração (5 minutos)"**, passo a passo para apresentar o app:
  1. Resetar a demo → onboarding (destacar a conexão de apps).
  2. Início → card de status e botão de pânico.
  3. Mapa → alertas estilo Waze (assalto, acidente, áreas escuras), reporte rápido, "Ainda está lá?" e rota segura; depois o feed da comunidade.
  4. Notícias → painel do bairro e "Para você".
  5. Agente → rotina, aba Fontes e "Como funciona".
  6. Chat → perguntar "Como está o Pina à noite?", mostrar a recusa de um assunto fora de segurança e depois o **modo disfarce** ("Oi, mãe…" → voz feminina → frase de socorro).
  7. Amigos → mapa de amigos, criar "Estamos juntos" e fazer um amigo sair do raio.
  8. Cascata → cenário "Desvio de rota à noite", com o usuário não respondendo até a Etapa 3; depois, repetir com a palavra de coação.
- Galeria com os prints de `docs/telas/`.
- Link para `docs/ARQUITETURA.md`.

## Parte C — Revisão final de qualidade
Revise o app inteiro e corrija:
- [ ] **Consistência visual**: cores, espaçamentos, raios, fontes e ícones iguais em todas as telas; nada de vermelho fora da emergência e do botão de pânico.
- [ ] **Tom dos textos**: acolhedor, claro e sem erros de português; padronizar termos ("contatos de segurança", "agente", "cascata").
- [ ] **Fluxos conectados**: dados alterados em uma tela refletem nas outras (ex.: novo contato aparece na cascata; app desconectado some da aba Fontes; relato novo aparece no mapa, no feed e no detalhe da região).
- [ ] **Estados**: carregando, vazio e erro em todas as listas.
- [ ] **Responsividade**: moldura no computador e tela cheia no celular, sem cortes nem rolagem horizontal.
- [ ] **Acessibilidade**: rótulos (`aria-label`) nos botões de ícone, contraste, foco visível e navegação por teclado.
- [ ] **Desempenho**: sem travamentos no mapa; usar lazy loading nas rotas.
- [ ] **Sem erros** no console do navegador.
- [ ] **Build de produção**: `npm run build` sem erros, e instruções no README para publicar gratuitamente (ex.: Vercel ou Netlify), passo a passo para leigos.
- [ ] Prints atualizados de todas as telas.

## Entregáveis desta etapa
- `docs/ARQUITETURA.md` completo, com diagramas Mermaid.
- `README.md` atualizado com o roteiro de demonstração.
- App revisado e build funcionando.
- Lista (`docs/CHANGELOG.md`) com o que foi corrigido na revisão.
