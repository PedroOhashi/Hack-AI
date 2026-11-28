import { useRouter } from 'expo-router';
import React from 'react';
import { TriggerPhrase, TRIGGER_PHRASE_MIN } from '@hackai/shared';
import { api } from '../../lib/api';
import { useApiData } from '../../lib/use-api-data';
import { TriggerPhrasesEditor } from '../../components/editors';
import {
  Button,
  Card,
  ErrorText,
  Hint,
  Screen,
  Subtitle,
  Title,
} from '../../components/ui';

export default function TriggerPhrasesScreen() {
  const router = useRouter();
  const { data, error, reload } = useApiData(() =>
    api<TriggerPhrase[]>('/trigger-phrases'),
  );
  const phrases = data ?? [];

  return (
    <Screen>
      <Title>Frases especiais</Title>
      <Subtitle>
        Se você disser ou escrever uma dessas frases em qualquer conversa no app, um
        pedido de socorro é disparado por trás — sem que nada mude na tela.
      </Subtitle>
      <Card>
        <Hint>Exemplos de boas frases:</Hint>
        <Hint>{'• "esqueci a chave do carro"'}</Hint>
        <Hint>{'• "a vizinha do 302 ligou de novo"'}</Hint>
        <Hint>Evite palavras muito comuns — elas geram alarmes falsos.</Hint>
      </Card>
      <TriggerPhrasesEditor phrases={phrases} onChanged={reload} />
      <ErrorText>{error}</ErrorText>
      <Button
        disabled={phrases.length < TRIGGER_PHRASE_MIN}
        onPress={() => router.push('/onboarding/coded-answers')}
      >
        Continuar
      </Button>
    </Screen>
  );
}
