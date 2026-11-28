import { useRouter } from 'expo-router';
import React from 'react';
import { EmergencyContact, EMERGENCY_CONTACT_MAX } from '@hackai/shared';
import { api } from '../../lib/api';
import { useApiData } from '../../lib/use-api-data';
import { EmergencyContactsEditor } from '../../components/editors';
import { Button, ErrorText, Hint, Screen, Subtitle, Title } from '../../components/ui';

export default function EmergencyContactsScreen() {
  const router = useRouter();
  const { data, error, reload } = useApiData(() =>
    api<EmergencyContact[]>('/emergency-contacts'),
  );
  const contacts = data ?? [];

  return (
    <Screen>
      <Title>Contatos de confiança</Title>
      <Subtitle>
        Pessoas reais que recebem um SMS com sua localização em caso de emergência (até{' '}
        {EMERGENCY_CONTACT_MAX}). Elas não precisam ter o app.
      </Subtitle>
      <Hint>Esta etapa é opcional — você pode adicionar depois.</Hint>
      <EmergencyContactsEditor contacts={contacts} onChanged={reload} />
      <ErrorText>{error}</ErrorText>
      <Button onPress={() => router.push('/onboarding/summary')}>Continuar</Button>
    </Screen>
  );
}
