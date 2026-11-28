import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import type { VerifyOtpResult } from '@hackai/shared';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import {
  Button,
  ErrorText,
  Field,
  Hint,
  Label,
  Screen,
  Subtitle,
  Title,
} from '../components/ui';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [stage, setStage] = useState<'phone' | 'code'>('phone');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const requestCode = async () => {
    setError('');
    setLoading(true);
    try {
      await api('/auth/otp/request', {
        method: 'POST',
        body: { phone },
        auth: false,
      });
      setStage('code');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setLoading(false);
    }
  };

  const verify = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await api<VerifyOtpResult>('/auth/otp/verify', {
        method: 'POST',
        body: { phone, code, name: name.trim() || undefined },
        auth: false,
      });
      await signIn(result);
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Title>HackAI</Title>
      <Subtitle>Entre com seu número de telefone.</Subtitle>

      {stage === 'phone' ? (
        <>
          <Label>Telefone</Label>
          <Field
            value={phone}
            onChangeText={setPhone}
            placeholder="+5511999998888"
            keyboardType="phone-pad"
            autoComplete="tel"
          />
          <Label>Seu nome (opcional, só no primeiro cadastro)</Label>
          <Field
            value={name}
            onChangeText={setName}
            placeholder="Como você quer ser chamado(a)"
            maxLength={120}
          />
          <ErrorText>{error}</ErrorText>
          <Button onPress={requestCode} loading={loading} disabled={!phone.trim()}>
            Enviar código por SMS
          </Button>
        </>
      ) : (
        <>
          <Hint>
            Enviamos um código de 6 dígitos para {phone}. Em desenvolvimento, o código
            aparece no console da API.
          </Hint>
          <Label>Código</Label>
          <Field
            value={code}
            onChangeText={setCode}
            placeholder="000000"
            keyboardType="number-pad"
            maxLength={6}
          />
          <ErrorText>{error}</ErrorText>
          <Button onPress={verify} loading={loading} disabled={code.length !== 6}>
            Entrar
          </Button>
          <Button variant="secondary" onPress={() => setStage('phone')}>
            Usar outro número
          </Button>
        </>
      )}
    </Screen>
  );
}
