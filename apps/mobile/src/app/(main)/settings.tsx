import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { ValidatePinResult } from '@hackai/shared';
import { api, ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import {
  CodedAnswersEditor,
  ConsentsEditor,
  EmergencyContactsEditor,
  PersonasEditor,
  PinsEditor,
  TriggerPhrasesEditor,
  useSummary,
} from '../../components/editors';
import {
  Button,
  Card,
  ErrorText,
  Field,
  Hint,
  Label,
  Screen,
  Subtitle,
  Title,
} from '../../components/ui';

/**
 * Configurações — protegidas pelo PIN normal.
 * A tela de desbloqueio se comporta igual para os dois PINs (o de coação
 * dispara o alerta silencioso no servidor sem nenhuma diferença visível).
 */
export default function SettingsScreen() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { summary, reload } = useSummary();
  const { signOut } = useAuth();
  const router = useRouter();

  const unlock = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api<ValidatePinResult>('/pins/validate', {
        method: 'POST',
        body: { pin },
      });
      if (res.ok) {
        setUnlocked(true);
      } else {
        setError('PIN incorreto.');
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 429) {
        setError('Muitas tentativas. Tente novamente em alguns minutos.');
      } else {
        setError(e instanceof Error ? e.message : 'Erro inesperado.');
      }
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = () => {
    Alert.alert(
      'Excluir conta',
      'Isso apaga TODOS os seus dados permanentemente. Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir tudo',
          style: 'destructive',
          onPress: async () => {
            try {
              await api('/users/me', { method: 'DELETE' });
              await signOut();
              router.replace('/');
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Erro inesperado.');
            }
          },
        },
      ],
    );
  };

  if (!unlocked) {
    return (
      <Screen>
        <Title>Configurações</Title>
        <Subtitle>Digite seu PIN para continuar.</Subtitle>
        <Field
          value={pin}
          onChangeText={setPin}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={6}
          placeholder="PIN"
        />
        <ErrorText>{error}</ErrorText>
        <Button onPress={unlock} loading={loading} disabled={!pin}>
          Desbloquear
        </Button>
      </Screen>
    );
  }

  if (!summary) {
    return (
      <Screen>
        <ActivityIndicator />
        <ErrorText>{error}</ErrorText>
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>Configurações</Title>

      <Label>PINs</Label>
      <Card>
        <Hint>Defina novos PINs. Os dois precisam ser diferentes.</Hint>
        <PinsEditor onSaved={reload} />
      </Card>

      <Label>Permissões</Label>
      <ConsentsEditor
        initial={summary.consents.filter((c) => c.granted).map((c) => c.type)}
        onSaved={reload}
      />

      <Label>Contatos do app</Label>
      <PersonasEditor personas={summary.personas} onChanged={reload} />

      <Label>Frases especiais</Label>
      <TriggerPhrasesEditor phrases={summary.triggerPhrases} onChanged={reload} />

      <Label>Respostas combinadas</Label>
      <CodedAnswersEditor initial={summary.codedAnswers} onSaved={reload} />

      <Label>Contatos de confiança</Label>
      <EmergencyContactsEditor contacts={summary.emergencyContacts} onChanged={reload} />

      <Label>Conta</Label>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ color: '#6B7280' }}>{summary.user.phone}</Text>
      </View>
      <Button variant="danger" onPress={deleteAccount}>
        Excluir minha conta e todos os dados
      </Button>
    </Screen>
  );
}
