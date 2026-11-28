import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../lib/auth';

export default function Index() {
  const { ready, signedIn, onboardingDone } = useAuth();

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  if (!signedIn) return <Redirect href="/login" />;
  if (!onboardingDone) return <Redirect href="/onboarding/welcome" />;
  return <Redirect href="/home" />;
}
