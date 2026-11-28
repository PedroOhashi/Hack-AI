import { Stack } from 'expo-router';

export default function MainLayout() {
  return (
    <Stack>
      <Stack.Screen name="home" options={{ title: 'Conversas' }} />
      <Stack.Screen
        name="settings"
        options={{ title: 'Configurações', headerBackTitle: 'Voltar' }}
      />
    </Stack>
  );
}
