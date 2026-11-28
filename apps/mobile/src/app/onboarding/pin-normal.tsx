import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { isValidPin } from '@hackai/shared';
import {
  Button,
  ErrorText,
  Field,
  Hint,
  Label,
  Screen,
  Subtitle,
  Title,
} from '../../components/ui';

export default function PinNormalScreen() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState('');

  const next = () => {
    setError('');
    if (!isValidPin(pin)) {
      setError('O PIN deve ter de 4 a 6 dígitos.');
      return;
    }
    if (pin !== pin2) {
      setError('Os dois campos não coincidem.');
      return;
    }
    router.push({
      pathname: '/onboarding/pin-duress',
      params: { pinNormal: pin },
    });
  };

  return (
    <Screen>
      <Title>Crie seu PIN</Title>
      <Subtitle>
        Este é o PIN que desbloqueia o app e cancela verificações de segurança de verdade.
        Guarde-o bem.
      </Subtitle>
      <Label>PIN (4 a 6 dígitos)</Label>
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
      <Hint>Nunca compartilhe este PIN com ninguém.</Hint>
      <ErrorText>{error}</ErrorText>
      <Button onPress={next}>Continuar</Button>
    </Screen>
  );
}
