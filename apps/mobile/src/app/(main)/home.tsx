import { useRouter } from 'expo-router';
import React from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../../lib/auth';
import { Button, Card, Hint, Screen, Subtitle, Title } from '../../components/ui';

export default function HomeScreen() {
  const router = useRouter();
  const { signOut } = useAuth();

  const logout = () => {
    Alert.alert('Sair', 'Deseja sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  return (
    <Screen>
      <Title>Conversas</Title>
      <Subtitle>Suas conversas aparecem aqui.</Subtitle>
      <Card>
        <Hint>Nenhuma conversa por enquanto.</Hint>
      </Card>
      <Button variant="secondary" onPress={() => router.push('/settings')}>
        Configurações
      </Button>
      <Button variant="secondary" onPress={logout}>
        Sair da conta
      </Button>
    </Screen>
  );
}
