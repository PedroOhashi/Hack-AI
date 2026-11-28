import { useRouter } from 'expo-router';
import React from 'react';
import { Persona, PERSONA_MIN } from '@hackai/shared';
import { api } from '../../lib/api';
import { useApiData } from '../../lib/use-api-data';
import { PersonasEditor } from '../../components/editors';
import { Button, ErrorText, Hint, Screen, Subtitle, Title } from '../../components/ui';

export default function PersonasScreen() {
  const router = useRouter();
  const { data, error, reload } = useApiData(() => api<Persona[]>('/personas'));
  const personas = data ?? [];

  return (
    <Screen>
      <Title>Seus contatos no app</Title>
      <Subtitle>
        Cadastre de 1 a 5 {'"contatos"'} com quem você vai conversar no app. Eles parecem
        pessoas reais da sua vida — na verdade, é a IA que responde por eles.
      </Subtitle>
      <Hint>
        Escolha nomes e relações que pareçam naturais para quem olhar sua tela (ex.:{' '}
        {'"Mãe"'}, {'"Ju"'}, {'"Amor"'}).
      </Hint>
      <PersonasEditor personas={personas} onChanged={reload} />
      <ErrorText>{error}</ErrorText>
      <Button
        disabled={personas.length < PERSONA_MIN}
        onPress={() => router.push('/onboarding/main-contact')}
      >
        Continuar
      </Button>
    </Screen>
  );
}
