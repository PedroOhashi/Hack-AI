# MENSAGEM 7 — Segurança, discrição, evidências e LGPD

> Devin, esta é a etapa final do MVP. Ela reforça o que torna o app seguro de usar perto
> de um agressor e protege os dados, que são muito sensíveis.

---

## 1. Discrição do app

### 1.1 Ícone e nome disfarçados
- O usuário pode escolher, nas configurações, um ícone e nome alternativos para o app
  (ex.: "Notas", "Calculadora", "Receitas", "Clima").
- Implementar com ícones alternativos (Android: activity-alias; iOS: alternate app icons).
- **Ao escolher um disfarce, ele deve funcionar de verdade**: ao abrir, aparece uma tela
  simples e funcional do app falso (ex.: uma calculadora que calcula). O app real abre com
  um gesto ou sequência secreta (ex.: digitar o PIN na calculadora e apertar "=").
- Na sequência secreta, o PIN de coação também funciona (dispara alerta silencioso).

### 1.2 Saída rápida
- Gesto rápido (ex.: chacoalhar o celular ou tocar 3 vezes num canto) que fecha a tela
  atual e mostra o app falso ou a tela inicial do chat disfarçado.

### 1.3 Notificações
- Revisar **todas** as notificações do app: nenhuma pode conter palavras como risco,
  alerta, segurança, polícia, socorro. Devem parecer mensagens de pessoas ou de um app
  comum.
- Na tela de bloqueio, usar textos genéricos.

### 1.4 Botão/gesto de pânico (SOS manual)
- Forma discreta de disparar nível 3 sem abrir nada visível (ex.: apertar o botão de
  volume em sequência, se a plataforma permitir; ou um atalho escondido no chat, como
  segurar a foto da persona por 3 s).
- Gera o sinal `SOS_MANUAL`.

## 2. Evidências (opcional, só com consentimento)
- Em incidentes nível 3, se o usuário autorizou na configuração:
  - gravar áudio do ambiente em segundo plano, em trechos (ex.: 30 s cada);
  - enviar para o servidor assim que possível;
  - armazenar **criptografado**, com acesso apenas do próprio usuário (e futuramente de
    autoridades, mediante solicitação formal dele).
- Respeitar as limitações de gravação em segundo plano de cada sistema e documentar.
- A gravação não pode exibir nenhum indicador próprio do app (os indicadores do sistema
  operacional, como o ponto laranja do iOS, não podem ser escondidos — documentar isso
  para o usuário saber).

## 3. LGPD e proteção de dados
- **Dados sensíveis**: localização, conversas, áudios, transcrições, evidências.
- Criptografia em trânsito (HTTPS/WSS) e em repouso (criptografia em nível de campo para
  conversas, transcrições e evidências).
- **Minimização**: guardar só o necessário e pelo menor tempo possível. Tabela de
  retenção configurável, por exemplo:
  - pontos brutos de localização: 30 dias;
  - mensagens do chat: 90 dias (ou até o usuário apagar);
  - dados de incidentes e evidências: até o usuário apagar.
- Tela de **Privacidade** onde o usuário pode:
  - ver quais dados existem;
  - exportar seus dados;
  - apagar histórico (chat, localização) ou a conta inteira.
- Termos de uso e política de privacidade (deixar a estrutura e textos-base para
  revisarmos com um advogado).
- Logs do servidor **não** podem conter conteúdo de conversas, localização exata ou PINs.
- Dados enviados às APIs de IA: enviar o mínimo necessário e documentar quais dados vão
  para cada provedor.

## 4. Segurança técnica
- Revisar autenticação, autorização (um usuário nunca acessa dados de outro, exceto o que
  a rede de apoio recebe durante um alerta), rate limiting e validação de entrada.
- Proteção contra força bruta nos PINs.
- Bloquear capturas de tela nas telas de configuração (Android: FLAG_SECURE).
- Dependências atualizadas e checagem automática de vulnerabilidades.

## 5. Testes de ponta a ponta (cenários completos)
Criar um roteiro de testes (e, quando possível, testes automatizados) para:
1. Desvio de rota → notificação → sem resposta → áudio → ligação → não atende → nível 2 →
   rede recebe alerta.
2. Usuário escreve palavra-gatilho no chat → nível 3 → rede e contatos de emergência
   recebem alerta com localização ao vivo → tela do usuário continua normal.
3. Agressor pega o celular e manda "cancelar" → usuário digita PIN de coação → app parece
   cancelar → alerta continua em nível 3.
4. Alarme falso → usuário digita PIN normal → incidente encerrado → localização para de
   ser compartilhada.
5. Celular sem internet durante o incidente → posições ficam guardadas e são enviadas
   quando a conexão voltar; SMS de reserva funciona.

## 6. Critérios de aceite
- [ ] O disfarce de ícone/nome funciona e o app falso é utilizável.
- [ ] A sequência secreta abre o app real; o PIN de coação dispara alerta por ela.
- [ ] Nenhuma notificação ou tela visível revela a função real do app.
- [ ] A gravação de evidências só acontece com consentimento e fica criptografada.
- [ ] Consigo exportar e apagar meus dados.
- [ ] Os 5 cenários de ponta a ponta passam.
- [ ] Documento final com: arquitetura, como rodar, limitações conhecidas por plataforma
      e próximos passos sugeridos.
