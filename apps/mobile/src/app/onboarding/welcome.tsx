import { useRouter } from 'expo-router';
import React from 'react';
import { Button, Card, Hint, Screen, Subtitle, Title } from '../../components/ui';

export default function WelcomeScreen() {
  const router = useRouter();
  return (
    <Screen>
      <Title>Bem-vindo(a)</Title>
      <Subtitle>
        Antes de começar, é importante você entender o que este aplicativo faz.
      </Subtitle>
      <Card>
        <Hint>
          • Este app funciona como um canal de socorro discreto: para quem olha por cima
          do seu ombro, ele parece um aplicativo de mensagens comum.
        </Hint>
        <Hint>
          {
            '• Você vai configurar contatos falsos ("personas") com quem a IA conversa, frases especiais que pedem ajuda sem chamar atenção, e contatos de confiança que recebem alertas.'
          }
        </Hint>
        <Hint>
          • Você também vai criar dois PINs: um normal e um de emergência silenciosa.
        </Hint>
        <Hint>
          • Nada na tela indica que um pedido de ajuda foi enviado. Lembre-se disso ao
          configurar suas frases e contatos.
        </Hint>
      </Card>
      <Button onPress={() => router.push('/onboarding/consents')}>
        Começar configuração
      </Button>
    </Screen>
  );
}
