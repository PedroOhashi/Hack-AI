import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: 'Voltar',
        headerBackVisible: false,
      }}
    >
      <Stack.Screen name="welcome" options={{ title: 'Bem-vindo(a)' }} />
      <Stack.Screen name="consents" options={{ title: 'Permissões' }} />
      <Stack.Screen name="pin-normal" options={{ title: 'Seu PIN' }} />
      <Stack.Screen name="pin-duress" options={{ title: 'PIN de segurança' }} />
      <Stack.Screen name="personas" options={{ title: 'Contatos do app' }} />
      <Stack.Screen name="main-contact" options={{ title: 'Contato principal' }} />
      <Stack.Screen name="trigger-phrases" options={{ title: 'Frases especiais' }} />
      <Stack.Screen name="coded-answers" options={{ title: 'Respostas combinadas' }} />
      <Stack.Screen
        name="emergency-contacts"
        options={{ title: 'Contatos de confiança' }}
      />
      <Stack.Screen name="summary" options={{ title: 'Resumo' }} />
    </Stack>
  );
}
