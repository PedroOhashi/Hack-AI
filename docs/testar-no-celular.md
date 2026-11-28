# Testar o Guardião no celular

> **Importante:** o Guardião é um app **web** (React + Vite) — não é um projeto
> React Native, então o **Expo Go não consegue rodar o app diretamente**.
> Mas dá para testar no celular de 3 jeitos, do mais fácil ao mais "app de verdade":

| Opção | Esforço | Resultado |
|---|---|---|
| **A. Abrir no navegador do celular** | 2 minutos | Site abre no Safari/Chrome do celular, experiência mobile real |
| **B. Publicar na Vercel** | 10 minutos | Link permanente tipo `https://guardiao.vercel.app` |
| **C. Expo Go com WebView** | ~15 minutos | Ícone de app de verdade no celular, por dentro é o site |

---

## Opção A — Navegador do celular (recomendada)

1. **Mac e celular na mesma rede Wi-Fi** (mesmo roteador).
2. No terminal, dentro da pasta do projeto:
   ```
   npm run dev:host
   ```
3. O terminal vai mostrar algo como:
   ```
   ➜  Local:   http://localhost:5173/
   ➜  Network: http://192.168.48.61:5173/
   ```
4. No celular, abra o **endereço "Network"** no navegador (ex.: `http://192.168.48.61:5173`).

Pronto — o app abre em tela cheia, sem a moldura de celular do desktop.

### Se não abrir
- Confira se o celular está no **mesmo Wi-Fi** do computador (não pode ser rede de visitante/5G).
- No Mac: **Ajustes do Sistema → Rede → Firewall** — desligue temporariamente, ou libere o Node.
- Algumas redes de empresa/escola bloqueiam a comunicação entre aparelhos (AP isolation) —
  nesse caso use a Opção B.

### Para virar "app" na tela inicial
- **iPhone (Safari)**: botão Compartilhar → "Adicionar à Tela de Início".
- **Android (Chrome)**: menu ⋮ → "Adicionar à tela inicial".

---

## Opção B — Publicar na Vercel (link permanente)

1. Crie conta grátis em <https://vercel.com> (pode entrar com o GitHub).
2. Suba o projeto para um repositório no GitHub.
3. Na Vercel: **Add New… → Project** → escolha o repositório → **Deploy**.
4. Abra o link gerado (`https://seu-app.vercel.app`) **no celular** — funciona em qualquer
   rede, até no 4G, e pode ser compartilhado com o grupo.

---

## Opção C — Expo Go com WebView (ícone de app)

O Expo Go **não roda projetos Vite**, mas dá para criar um app Expo mínimo que só exibe o
site do Guardião num WebView — útil se a banca exigir "abrir como app".

1. Em **outra pasta** (fora do Hack-AI):
   ```
   npx create-expo-app guardiao-shell --template blank
   cd guardiao-shell
   npx expo install react-native-webview
   ```
2. Rode o Guardião no computador com `npm run dev:host` e anote o IP (ex.: `192.168.48.61`).
3. Substitua o conteúdo de `App.js` do projeto Expo por:
   ```jsx
   import { WebView } from 'react-native-webview'
   import { SafeAreaView } from 'react-native'

   export default function App() {
     return (
       <SafeAreaView style={{ flex: 1 }}>
         <WebView source={{ uri: 'http://192.168.48.61:5173' }} />
       </SafeAreaView>
     )
   }
   ```
   (troque o IP pelo que aparecer no seu terminal).
4. `npx expo start` → abra o **Expo Go** no celular → escaneie o QR code.
5. O Guardião abre dentro do app.

> Observação: recursos do app que simulam sensores nativos (voz, vibração) ficam limitados
> dentro do WebView. Para a demo, a Opção A no navegador costuma funcionar melhor.

---

## Roteiro de teste rápido no celular

1. **Onboarding** → avance até "Conectar apps" e autorize um app.
2. **Início** → segure o **botão de pânico** por 3 s → cascata abre.
3. **Mapa** → toque num ícone → card explica o que é e o que acontece ali.
4. **Chat** → pergunte "Como está o Pina à noite?" → depois ative o disfarce
   (segure o avatar 2 s).
5. **Amigos** → crie um "Estamos juntos" e use o painel do apresentador para tirar
   alguém do raio.
6. **Perfil** → privacidade → "Exportar meus dados" baixa um JSON no celular.

Para recomeçar do zero: **Perfil → Resetar demonstração**.

---

## 🆕 App real (Expo) — pasta `mobile/`

O Guardião agora tem uma versão React Native/Expo em `mobile/`, com todas as telas portadas da versão web.

### Rodando no celular (Expo Go)

```bash
cd mobile
npx expo start
```

1. Instale o **Expo Go** (App Store / Play Store) no celular.
2. Aponte a câmera (iOS) ou o scanner do app (Android) para o QR code.
3. O app abre direto no celular, na mesma rede Wi-Fi.

> ⚠️ **Mapa**: `react-native-maps` não roda no Expo Go — use um dev build (`npx expo run:android` ou `eas build --profile development`) para o mapa real. Na prévia web (`npx expo start --web`) um mapa estilizado de fallback (`Mapa.web.tsx`) mostra pins, clusters e áreas escuras.

### Prévia no navegador

```bash
cd mobile
npx expo start --web   # abre em http://localhost:8081
```

Útil para testar fluxo de telas sem celular nem build nativo.
