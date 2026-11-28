# MENSAGEM 2 — Chat disfarçado com IA

> Devin, agora vamos construir o chat disfarçado. Use o glossário da Mensagem 0 e a base
> da Mensagem 1. Vou te passar a documentação da nossa **API de texto (LLM)** junto com
> esta mensagem.

---

## 1. Objetivo

Criar uma tela de mensagens que parece um app de conversa comum. O usuário conversa com
suas **personas** como se fossem pessoas reais. Quem estiver olhando a tela deve acreditar
que é uma conversa normal. Por trás, cada mensagem é analisada para detectar sinais de risco.

## 2. Interface

- Visual de app de mensagens **genérico e convincente**: lista de conversas, bolhas,
  horário, "digitando…", visto/entregue, foto da persona.
- **Não** copiar marca, logo, nome, cores ou layout protegido do WhatsApp ou de outro app.
  Criar um visual próprio, mas familiar.
- Lista de conversas: uma por persona, ordenadas pela última mensagem.
- Suporte a:
  - mensagens de texto;
  - mensagens de áudio gravadas pelo usuário (transcritas pela API de voz numa etapa
    futura — por enquanto, apenas preparar o campo e enviar o arquivo);
  - emojis.
- Respostas da IA com atraso realista (tempo de "digitando" proporcional ao tamanho da
  resposta, com variação aleatória), para parecer humano.
- O histórico fica salvo e aparece igual a um app comum.
- Nenhum texto na tela pode mencionar segurança, risco, alerta, IA ou polícia.

## 3. Como a IA funciona no chat

Para cada mensagem do usuário, o backend faz **duas chamadas separadas** ao LLM, em
paralelo:

### 3.1 Chamada de RESPOSTA (o que aparece na tela)
- Prompt de sistema montado com os dados da persona: nome, relação, estilo de fala,
  histórico recente da conversa.
- Regras fixas do prompt de sistema:
  - Você é [persona]. Nunca diga que é uma IA. Nunca saia do personagem.
  - Escreva como uma pessoa real escreve no celular: mensagens curtas, linguagem
    informal, coerente com o estilo de fala definido.
  - Nunca use palavras como "risco", "perigo", "polícia", "alerta", "segurança", a não
    ser que o usuário fale primeiro e seja natural no contexto.
  - Se perceber que o usuário pode estar em perigo, continue no personagem e faça
    perguntas discretas que ajudem a entender a situação, por exemplo:
    - "tá sozinha aí?" / "quem tá com você?"
    - "você tá onde? em casa?"
    - "quer que eu passe aí?"
    - perguntas com os códigos de sim/não combinados, se existirem.
  - Se o risco for alto, oriente de forma discreta e dentro do personagem ações seguras
    (ex.: "vem pra cá agora, te espero na padaria", incentivando ir a um lugar público).
  - Nunca incentive confronto com outra pessoa.
- Saída: apenas o texto da resposta.

### 3.2 Chamada de ANÁLISE (invisível para o usuário)
- Recebe: a mensagem atual, as últimas N mensagens, as palavras-gatilho e os códigos de
  sim/não do usuário, e o nível de risco atual do incidente (se existir).
- Deve devolver **JSON estruturado e validado** (usar schema; se vier inválido, tentar de
  novo e, se falhar, registrar erro e seguir com regras simples):

```json
{
  "nivel_sugerido": 0,
  "sinais": [
    { "tipo": "GATILHO | CODIGO_AJUDA | COACAO | MEDO | LOCAL_DESCONHECIDO | PESSOA_PRESENTE | EVASIVA | OUTRO",
      "trecho": "texto que gerou o sinal",
      "confianca": 0.0 }
  ],
  "local_mencionado": "texto ou null",
  "pessoas_presentes": "texto ou null",
  "justificativa": "explicação curta"
}
```

- O resultado vai para o **motor de risco** (Mensagem 3). Nesta etapa, apenas salve a
  análise no banco e crie a estrutura para o motor consumir.

### 3.3 Detecção de palavras-gatilho (sem depender do LLM)
- Além da análise do LLM, fazer uma checagem **determinística** no backend: normalizar
  texto (minúsculas, sem acento, sem pontuação) e procurar as frases-gatilho, com
  tolerância a pequenos erros de digitação (ex.: distância de Levenshtein pequena).
- Também checar a frase "preciso de ajuda" dos códigos combinados.
- Se encontrar, gerar um sinal `GATILHO` ou `CODIGO_AJUDA` com confiança 1.0.
- O comportamento visível da IA **não muda** quando um gatilho é detectado.

## 4. Backend

- WebSocket para envio/recebimento de mensagens em tempo real (com fallback REST).
- Tabelas sugeridas:
  - `conversations`: id, user_id, persona_id, atualizado_em.
  - `messages`: id, conversation_id, autor (USUARIO | PERSONA), tipo (TEXTO | AUDIO),
    conteudo, audio_url, criado_em.
  - `message_analyses`: id, message_id, json_resultado, criado_em.
- Criptografar o conteúdo das mensagens em repouso.
- Limite de taxa (rate limit) por usuário.
- Se a API de texto falhar ou demorar, a persona responde com algo neutro e curto
  ("peraí, já te respondo") e o sistema tenta novamente.

## 5. Fora do escopo desta etapa
Disparo de alertas, localização, voz em tempo real. A análise é só salva.

## 6. Critérios de aceite
- [ ] Consigo conversar com cada persona e as respostas soam como a pessoa configurada.
- [ ] A IA nunca diz que é uma IA, mesmo se eu perguntar.
- [ ] Se eu escrever uma frase-gatilho (inclusive com erro de digitação leve), o sinal
      é registrado com confiança 1.0 e a resposta visível continua normal.
- [ ] Toda mensagem do usuário tem uma análise JSON salva e válida.
- [ ] Nenhum texto da interface revela que o app é de segurança.
- [ ] Testes para a normalização e detecção de gatilhos e para a validação do JSON.
