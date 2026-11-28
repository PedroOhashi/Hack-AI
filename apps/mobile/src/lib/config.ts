import Constants from 'expo-constants';

/**
 * URL base da API. Prioridade:
 * 1. EXPO_PUBLIC_API_URL (variável de ambiente)
 * 2. extra.apiUrl no app.json
 * 3. IP da máquina que roda o Metro (funciona no celular físico na mesma rede)
 * 4. localhost (emulador)
 */
export function getApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');

  const fromConfig = Constants.expoConfig?.extra?.apiUrl;
  if (fromConfig) return String(fromConfig).replace(/\/$/, '');

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) return `http://${host}:3000`;
  }

  return 'http://localhost:3000';
}
