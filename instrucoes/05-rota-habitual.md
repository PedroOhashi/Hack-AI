# MENSAGEM 5 — Aprendizado de rota habitual e detecção de desvio

> Devin, nesta etapa o app aprende os trajetos do dia a dia do usuário e percebe quando
> algo foge do normal. O desvio vira um sinal `DESVIO_ROTA` para o motor de risco
> (Mensagem 3).

---

## 1. Objetivo

1. Coletar a localização do usuário em segundo plano, de forma eficiente.
2. Aprender **lugares frequentes** e **rotas habituais** (trajeto + horário + dias).
3. Detectar **desvios** e enviar sinais ao motor de risco.

## 2. Coleta de localização

- Usar `expo-location` + `expo-task-manager` (localização em segundo plano).
- Pedir permissão "Sempre" (iOS) / "Permitir o tempo todo" (Android) **somente depois**
  de explicar o motivo numa tela própria. Se o usuário negar, o resto do app continua
  funcionando, só a detecção de rota fica desativada.
- Economia de bateria:
  - usar mudanças significativas de localização e geofences quando parado;
  - aumentar a frequência apenas quando o usuário estiver se movendo;
  - nunca usar GPS em alta frequência fora de um incidente.
- Enviar pontos para o backend em lotes; guardar localmente se estiver offline.
- Documentar as limitações de cada sistema (iOS pode pausar o app; alguns Androids
  matam apps em segundo plano — orientar o usuário a desativar a otimização de bateria).

## 3. Aprendizado

### 3.1 Período de aprendizado
- Primeiros **14 dias** (configurável): só aprende, **não** gera alertas de desvio.
- Mostrar ao usuário que o app está "aprendendo a rotina" e quantos dias faltam.

### 3.2 Lugares frequentes
- Agrupar pontos onde o usuário fica parado (ex.: mais de 10 min) usando clusterização
  (ex.: DBSCAN) para descobrir lugares como casa, trabalho, faculdade, academia.
- O usuário pode **nomear e confirmar** esses lugares, ou adicioná-los manualmente.

### 3.3 Rotas habituais
- Uma rota = deslocamento entre dois lugares frequentes, com:
  - trajeto aproximado (linha simplificada);
  - faixa de horário de saída e chegada;
  - dias da semana;
  - duração típica.
- Considerar rota habitual quando se repete um mínimo de vezes (ex.: 3 vezes em 2 semanas).
- O usuário pode ver, editar e apagar rotas, e também **cadastrar manualmente** uma rota
  (útil para quem não quer esperar o aprendizado).
- O aprendizado continua depois do período inicial, para acompanhar mudanças de rotina.

## 4. Detecção de desvio

Gerar um sinal `DESVIO_ROTA` quando, durante uma rota habitual ou na janela de horário
dela:
- o usuário se afasta do trajeto mais que **X metros** (padrão 500 m, configurável) por
  mais de **Y minutos** (padrão 5 min);
- o trajeto está demorando muito mais que o normal (ex.: 50% acima da duração típica);
- o usuário para por muito tempo em um local **desconhecido** (não frequente);
- o celular para de enviar localização de forma anormal no meio de uma rota (gera sinal
  `SEM_RESPOSTA` com origem `ROTA`).

### 4.1 Reduzir alarmes falsos
- Ignorar desvios dentro de lugares frequentes conhecidos.
- Permitir o "**Modo fora da rotina**": o usuário avisa (com PIN normal) que hoje vai fazer
  algo diferente por X horas e o app não gera desvios nesse período.
- Considerar a precisão do GPS (ignorar pontos com precisão ruim).
- Registrar quando o usuário responde "estou bem" a um desvio, para ajustar sensibilidade
  daquela rota no futuro.

## 5. Privacidade
- Pontos brutos de localização ficam guardados por tempo limitado (ex.: 30 dias) e depois
  são apagados; ficam apenas os lugares e rotas aprendidos.
- O usuário pode ver e apagar seu histórico a qualquer momento.
- Criptografia em repouso.

## 6. Tabelas sugeridas
- `location_points`: id, user_id, geom, precisao, velocidade, criado_em.
- `frequent_places`: id, user_id, nome, geom (centro), raio, confirmado.
- `habitual_routes`: id, user_id, origem_place_id, destino_place_id, trajeto (linestring),
  dias_semana, hora_inicio, hora_fim, duracao_tipica, vezes_observada, manual (bool).
- `routine_pauses`: id, user_id, inicio, fim.

## 7. Critérios de aceite
- [ ] O app coleta localização em segundo plano sem drenar a bateria de forma absurda
      (documentar o consumo medido em um dia de teste).
- [ ] Após o período de aprendizado (ou com dados simulados), aparecem lugares e rotas
      habituais coerentes.
- [ ] Consigo cadastrar uma rota manualmente.
- [ ] Simulando um desvio, o motor de risco recebe o sinal `DESVIO_ROTA` e abre um
      incidente nível 1.
- [ ] O "Modo fora da rotina" impede alertas no período definido.
- [ ] Criar um **simulador de trajetos** (script ou tela de debug) para testarmos sem
      precisar sair andando na rua.
- [ ] Testes para as regras de desvio.
