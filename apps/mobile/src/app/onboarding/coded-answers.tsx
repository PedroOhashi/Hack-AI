import { useRouter } from 'expo-router';
import React from 'react';
import { CodedAnswersEditor } from '../../components/editors';
import { Button, Card, Hint, Screen, Subtitle, Title } from '../../components/ui';

export default function CodedAnswersScreen() {
  const router = useRouter();
  return (
    <Screen>
      <Title>Respostas combinadas (opcional)</Title>
      <Subtitle>
        Quando o app te fizer uma pergunta de verificação, você pode responder com frases
        combinadas que só você entende.
      </Subtitle>
      <Card>
        <Hint>Exemplo:</Hint>
        <Hint>{'• "comprei pão" → significa "estou bem"'}</Hint>
        <Hint>{'• "esqueci o pão" → significa "preciso de ajuda"'}</Hint>
      </Card>
      <CodedAnswersEditor
        initial={null}
        onSaved={() => router.push('/onboarding/emergency-contacts')}
      />
      <Button
        variant="secondary"
        onPress={() => router.push('/onboarding/emergency-contacts')}
      >
        Pular esta etapa
      </Button>
    </Screen>
  );
}
