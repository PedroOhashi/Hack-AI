# MENSAGEM 3 — Motor de risco e incidentes

> Devin, esta etapa é o "cérebro" do sistema. Ela recebe sinais de todas as
> funcionalidades (chat agora; rota, voz e PIN de coação depois) e decide o nível de risco.
> Use exatamente os níveis 0–3 da Mensagem 0.

---

## 1. Objetivo

Criar um serviço no backend que:
1. recebe **sinais** de qualquer origem;
2. abre ou atualiza um **incidente**;
3. calcula o **nível de risco** com regras claras;
4. dispara as **ações** correspondentes ao nível (as ações em si serão implementadas nas
   próximas etapas — aqui, crie os eventos/ganchos).

## 2. Princípio: regras decidem, IA sugere

O LLM só **sugere** um nível e aponta sinais. A decisão final é feita por **regras
determinísticas** no backend, para que o comportamento seja previsível, testável e
auditável. Nunca dispare um alerta apenas porque o LLM disse.

## 3. Sinais

Formato único de entrada:

```ts
type Signal = {
  userId: string;
  origem: 'CHAT' | 'ROTA' | 'ESCADA' | 'LIGACAO' | 'PIN' | 'MANUAL';
  tipo: 'GATILHO' | 'CODIGO_AJUDA' | 'CODIGO_OK' | 'PIN_COACAO' | 'DESVIO_ROTA'
      | 'SEM_RESPOSTA' | 'COACAO' | 'MEDO' | 'EVASIVA' | 'PESSOA_PRESENTE'
      | 'LOCAL_DESCONHECIDO' | 'SOS_MANUAL' | 'OUTRO';
  confianca: number;        // 0 a 1
  nivelSugeridoIA?: 0|1|2|3;
  detalhes?: Record<string, unknown>;
  criadoEm: Date;
};
```

## 4. Regras de nível (versão inicial — deixe configurável num arquivo de regras)

**Vai direto para nível 3:**
- `PIN_COACAO`
- `GATILHO` (confiança ≥ 0.9)
- `CODIGO_AJUDA` (confiança ≥ 0.9)
- `SOS_MANUAL` (botão/gesto de pânico, se existir)

**Nível 2:**
- `SEM_RESPOSTA` depois que a escada chegou à etapa de ligação (Mensagem 6)
- 2 ou mais sinais entre `COACAO`, `MEDO`, `EVASIVA`, `PESSOA_PRESENTE` com
  confiança ≥ 0.7 dentro de 15 minutos
- `nivelSugeridoIA` ≥ 2 **combinado** com pelo menos 1 sinal de confiança ≥ 0.7

**Nível 1:**
- `DESVIO_ROTA`
- Qualquer sinal isolado de `COACAO`, `MEDO`, `EVASIVA`, `LOCAL_DESCONHECIDO`
- `nivelSugeridoIA` = 1

**Reduz suspeita (mas não encerra o incidente):**
- `CODIGO_OK` dito de forma natural → registra, pausa a escada, mas mantém o incidente
  aberto por um tempo de observação (ex.: 30 min).

## 5. Incidentes

- Um usuário só pode ter **um incidente aberto por vez**. Novos sinais entram nele.
- Estados: `ABERTO` → `ENCERRADO_PELO_USUARIO` | `ENCERRADO_POR_TEMPO` |
  `ENCERRADO_POR_OPERADOR`.
- **O nível só sobe automaticamente.** Só desce/encerra com:
  - PIN normal digitado pelo usuário; ou
  - nível 1 sem novos sinais por um tempo configurável (ex.: 2h) → `ENCERRADO_POR_TEMPO`.
  - Níveis 2 e 3 **nunca** encerram por tempo, só com PIN normal.
- Se o PIN de coação for usado para "cancelar", o incidente **parece** encerrado no app,
  mas continua aberto e sobe para 3.

Tabelas sugeridas:
- `incidents`: id, user_id, status, nivel_atual, aberto_em, encerrado_em, motivo_encerramento.
- `signals`: id, incident_id, user_id, origem, tipo, confianca, detalhes, criado_em.
- `risk_assessments`: id, incident_id, nivel_anterior, nivel_novo, regra_aplicada,
  sinais_ids, justificativa, criado_em.

## 6. Ações por nível (criar como eventos internos)

Ao mudar de nível, publicar um evento interno (ex.: `incident.level_changed`) que os
outros módulos vão escutar:
- Nível 1 → iniciar a **escada de verificação** (Mensagem 6), se ainda não estiver rodando.
- Nível 2 → **alerta para a rede de apoio** (Mensagem 4).
- Nível 3 → **alerta para rede de apoio + contatos de emergência + localização ao vivo +
  gravação de evidência** (Mensagens 4 e 7).

Cada ação deve ser **idempotente**: se o evento chegar duas vezes, não envia o alerta
duas vezes.

## 7. Auditoria e painel de debug
- Todo cálculo de nível gera um `risk_assessment` explicando qual regra foi aplicada.
- Criar uma rota de admin (protegida, só em desenvolvimento) para visualizar a linha do
  tempo de um incidente: sinais, mudanças de nível e ações disparadas.

## 8. Integração com o chat (Mensagem 2)
- Converter cada `message_analysis` e cada detecção de gatilho em `Signal` e enviar ao
  motor.

## 9. Critérios de aceite
- [ ] Escrever uma frase-gatilho no chat abre um incidente nível 3 e gera o evento de ação.
- [ ] Usar o PIN de coação abre/eleva um incidente para nível 3, e o app mostra como se
      estivesse tudo normal.
- [ ] Dois sinais de coação/medo em 15 min levam ao nível 2.
- [ ] O nível nunca desce sozinho; só o PIN normal encerra incidentes de nível 2 e 3.
- [ ] Cada mudança de nível tem um `risk_assessment` com a regra aplicada.
- [ ] Ações não são duplicadas.
- [ ] Testes unitários cobrindo **todas** as regras da seção 4 e da seção 5.
