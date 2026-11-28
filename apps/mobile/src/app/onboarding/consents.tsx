import { useRouter } from 'expo-router';
import React from 'react';
import { ConsentsEditor } from '../../components/editors';
import { Button, Hint, Screen, Subtitle, Title } from '../../components/ui';

export default function ConsentsScreen() {
  const router = useRouter();
  return (
    <Screen>
      <Title>Permissões</Title>
      <Subtitle>
        Cada permissão é opcional e pode ser alterada depois. Sem elas, algumas proteções
        não funcionam.
      </Subtitle>
      <ConsentsEditor onSaved={() => router.push('/onboarding/pin-normal')} />
      <Hint>Você pode mudar essas escolhas depois em Configurações.</Hint>
      <Button variant="secondary" onPress={() => router.push('/onboarding/pin-normal')}>
        Continuar sem salvar
      </Button>
    </Screen>
  );
}
