import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { isValidPin } from '@hackai/shared';
import { api } from '../../lib/api';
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

export default function PinDuressScreen() {
  const router = useRouter();
  const { pinNormal } = useLocalSearchParams<{ pinNormal: string }>();
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setError('');
    if (!isValidPin(pin)) {
      setError('O PIN deve ter de 4 a 6 dígitos.');
      return;
    }
    if (pin !== pin2) {
      setError('Os dois campos não coincidem.');
      return;
    }
    if (pin === pinNormal) {
      setError('Este PIN precisa ser diferente do primeiro.');
      return;
    }
    setLoading(true);
    try {
      await api('/pins', {
        method: 'PUT',
        body: { pinNormal, pinCoacao: pin },
      });
      router.push('/onboarding/personas');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Title>PIN de emergência silenciosa</Title>
      <Subtitle>
        Este é um segundo PIN, para uma situação em que alguém obrigue você a desbloquear
        o app.
      </Subtitle>
      <Card>
        <Hint>
          Quando você digita este PIN, o app parece desbloquear normalmente — nada na tela
          muda. Por trás, ele dispara um pedido de socorro silencioso.
        </Hint>
      </Card>
      <Label>PIN alternativo (4 a 6 dígitos)</Label>
      <Field
        value={pin}
        onChangeText={setPin}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
      />
      <Label>Digite de novo</Label>
      <Field
        value={pin2}
        onChangeText={setPin2}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
      />
      <ErrorText>{error}</ErrorText>
      <Button onPress={save} loading={loading}>
        Salvar PINs
      </Button>
    </Screen>
  );
}
