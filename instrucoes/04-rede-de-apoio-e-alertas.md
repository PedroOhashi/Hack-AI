# MENSAGEM 4 — Rede de apoio, contatos de emergência e alertas

> Devin, agora vamos implementar o que acontece quando o motor de risco (Mensagem 3)
> sobe o nível para 2 ou 3: avisar pessoas reais com a localização exata do usuário.

---

## 1. Objetivo

1. Permitir que o usuário monte sua **rede de apoio** (pessoas de confiança que usam o app).
2. Enviar **alertas** para a rede de apoio e para os **contatos de emergência**.
3. Compartilhar **localização ao vivo** durante o incidente.
4. Permitir que quem recebeu o alerta responda e acompanhe.

## 2. Rede de apoio

### 2.1 Convite
- O usuário convida alguém pelo telefone. O convidado recebe SMS com link para baixar o
  app e aceitar.
- O convite precisa ser **aceito** pelo convidado (nunca adicionar alguém sem aceite).
- O usuário pode remover membros; o membro pode sair da rede a qualquer momento.
- Uma pessoa pode estar na rede de vários usuários.

### 2.2 Proximidade
- Membros da rede que permitiram compartilhar a própria localização aproximada
  enviam uma posição atualizada periodicamente (baixa frequência, para economizar bateria).
- Usar PostGIS para encontrar membros **próximos** do usuário em perigo (raio
  configurável, ex.: 5 km). Membros próximos aparecem primeiro e recebem alerta com
  prioridade, mas **todos** os membros da rede recebem o alerta.

## 3. Alertas

### 3.1 Quem recebe o quê

| Nível | Rede de apoio (push no app) | Contatos de emergência (SMS) |
|---|---|---|
| 2 | Sim | Não |
| 3 | Sim | Sim |

### 3.2 Conteúdo do alerta
- **Push para a rede de apoio**: notificação de alta prioridade (som/vibração
  diferenciados) com nome do usuário, nível, horário e botão para abrir. Ao abrir:
  - mapa com localização ao vivo do usuário;
  - endereço aproximado (geocodificação reversa);
  - bateria do celular do usuário;
  - resumo curto do que gerou o alerta, sem expor a conversa inteira (ex.: "Palavra
    combinada de socorro usada às 21:14");
  - botões: "Estou indo", "Liguei para a polícia (190)", "Não consigo ajudar agora";
  - botão para ligar para 190 e para 180 diretamente.
- **SMS para contatos de emergência**: texto curto e claro, ex.:
  "[Nome] pode estar em perigo e acionou um alerta. Localização ao vivo: [link]. Se não
  conseguir contato, ligue 190."
  - O link abre uma **página web simples** (sem precisar de app) com mapa e localização
    ao vivo, protegida por token aleatório e que expira quando o incidente for encerrado.

### 3.3 Discrição no celular do USUÁRIO
- **Nada** aparece no celular do usuário em perigo indicando que o alerta foi enviado.
  Nenhuma notificação, som, vibração ou mudança na tela.
- As respostas da rede ("estou indo") **não** aparecem como notificação para o usuário.
  Elas podem, opcionalmente, ser repassadas de forma disfarçada pela persona no chat
  (ex.: a "amiga" escreve "tô saindo daqui, chego em 10 min").

### 3.4 Localização ao vivo
- Durante um incidente nível 2 ou 3, o app do usuário envia a localização em alta
  frequência (ex.: a cada 10–15 s em movimento), mesmo em segundo plano.
- Se o celular ficar sem internet, guardar as posições e enviar quando voltar.
- Se o celular desligar ou parar de enviar, mostrar para a rede a **última localização
  conhecida** e há quanto tempo.
- Encerrar o compartilhamento quando o incidente for encerrado com o PIN normal.

### 3.5 Confiabilidade
- Envio de alertas por **fila** com reenvio automático em caso de falha.
- Se o push falhar para um membro da rede, mandar SMS como reserva.
- Registrar status de cada envio (enviado, entregue, aberto, respondido).

## 4. Integração futura com órgãos de segurança
- Não existe API pública aberta para despachar a polícia até um local. Por isso:
  - criar uma interface `EmergencyDispatchProvider` com um método como
    `dispatch(incident, location)`;
  - implementar por enquanto um `NoopDispatchProvider` que só registra no log;
  - deixar documentado onde plugar uma futura parceria (central de monitoramento,
    secretaria de segurança, etc.).

## 5. Tabelas sugeridas
- `support_network`: id, user_id, membro_user_id, status (CONVIDADO | ATIVO | REMOVIDO),
  criado_em.
- `member_locations`: user_id, geom (PostGIS point), atualizado_em.
- `incident_locations`: id, incident_id, geom, precisao, bateria, criado_em.
- `alert_deliveries`: id, incident_id, destinatario (membro ou contato), canal
  (PUSH | SMS), status, resposta, criado_em, atualizado_em.
- `live_links`: token, incident_id, expira_em.

## 6. Critérios de aceite
- [ ] Consigo convidar alguém, essa pessoa aceita e passa a fazer parte da rede.
- [ ] Ao forçar um incidente nível 2, toda a rede recebe push; contatos de emergência não.
- [ ] Ao forçar nível 3, a rede recebe push e os contatos de emergência recebem SMS com
      link funcionando.
- [ ] O mapa mostra a localização se atualizando em tempo real.
- [ ] O celular do usuário em perigo não mostra nenhum sinal de que o alerta foi enviado.
- [ ] As respostas da rede ficam registradas.
- [ ] Ao encerrar com PIN normal, a localização para de ser compartilhada e o link expira.
- [ ] Falha de push gera SMS de reserva.
