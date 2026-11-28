import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { CONSENT_TYPE_LABELS, PERSONA_RELATION_LABELS } from '@hackai/shared';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useSummary } from '../../components/editors';
import { Button, Card, ErrorText, Hint, Label, Screen, Title } from '../../components/ui';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Text style={{ fontWeight: '600', flex: 1 }}>{label}</Text>
      <Text style={{ flex: 2 }}>{value}</Text>
    </View>
  );
}

export default function SummaryScreen() {
  const router = useRouter();
  const { markOnboardingDone } = useAuth();
  const { summary, error, loading } = useSummary();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const finish = async () => {
    setSaving(true);
    setSaveError('');
    try {
      await api('/onboarding/complete', { method: 'POST' });
      markOnboardingDone();
      router.replace('/home');
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>Resumo</Title>
      <ErrorText>{error}</ErrorText>
      {summary && (
        <>
          <Card>
            <Label>PINs</Label>
            <Row label="Configurados" value={summary.hasPins ? 'Sim' : 'Não'} />
          </Card>
          <Card>
            <Label>Permissões concedidas</Label>
            {summary.consents.length === 0 && <Hint>Nenhuma registrada.</Hint>}
            {summary.consents.map((c) => (
              <Row
                key={c.type}
                label={CONSENT_TYPE_LABELS[c.type]}
                value={c.granted ? 'Sim' : 'Não'}
              />
            ))}
          </Card>
          <Card>
            <Label>Contatos do app ({summary.personas.length})</Label>
            {summary.personas.map((p) => (
              <Row
                key={p.id}
                label={p.displayName}
                value={`${PERSONA_RELATION_LABELS[p.relation]}${
                  p.isMainContact ? ' · principal' : ''
                }`}
              />
            ))}
          </Card>
          <Card>
            <Label>Frases especiais ({summary.triggerPhrases.length})</Label>
            {summary.triggerPhrases.map((t) => (
              <Text key={t.id}>• {t.phrase}</Text>
            ))}
          </Card>
          <Card>
            <Label>Respostas combinadas</Label>
            <Row label='"Estou bem"' value={summary.codedAnswers?.phraseImOk ?? '—'} />
            <Row
              label='"Preciso de ajuda"'
              value={summary.codedAnswers?.phraseNeedHelp ?? '—'}
            />
          </Card>
          <Card>
            <Label>Contatos de confiança ({summary.emergencyContacts.length})</Label>
            {summary.emergencyContacts.length === 0 && <Hint>Nenhum cadastrado.</Hint>}
            {summary.emergencyContacts.map((c) => (
              <Row key={c.id} label={c.name} value={c.phone} />
            ))}
          </Card>
        </>
      )}
      <ErrorText>{saveError}</ErrorText>
      <Button onPress={finish} loading={saving}>
        Concluir configuração
      </Button>
    </Screen>
  );
}
