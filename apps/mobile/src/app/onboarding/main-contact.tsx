import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Persona, PERSONA_RELATION_LABELS } from '@hackai/shared';
import { api } from '../../lib/api';
import { useApiData } from '../../lib/use-api-data';
import {
  Button,
  ChipRow,
  ErrorText,
  Hint,
  OptionChip,
  Screen,
  Subtitle,
  Title,
} from '../../components/ui';

export default function MainContactScreen() {
  const router = useRouter();
  const { data, error: loadError } = useApiData(() => api<Persona[]>('/personas'));
  const personas = data ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Se o usuário não escolheu ainda, usa o contato principal já salvo.
  const selected = picked ?? personas.find((p) => p.isMainContact)?.id ?? null;

  const save = async () => {
    if (!selected) return;
    setLoading(true);
    setError('');
    try {
      await api(`/personas/${selected}/main-contact`, { method: 'POST' });
      router.push('/onboarding/trigger-phrases');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Title>Contato principal</Title>
      <Subtitle>
        {
          'Se algum dia você não responder às verificações do app, este é o "contato" que vai te ligar para checar se está tudo bem.'
        }
      </Subtitle>
      <Hint>
        Escolha a persona mais convincente para aparecer na sua tela como uma ligação de
        verdade.
      </Hint>
      <ChipRow>
        {personas.map((p) => (
          <OptionChip
            key={p.id}
            label={`${p.displayName} (${PERSONA_RELATION_LABELS[p.relation]})`}
            selected={selected === p.id}
            onPress={() => setPicked(p.id)}
          />
        ))}
      </ChipRow>
      <ErrorText>{error || loadError}</ErrorText>
      <Button onPress={save} loading={loading} disabled={!selected}>
        Continuar
      </Button>
    </Screen>
  );
}
