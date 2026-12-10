# Clarity

This repository is the Expo Go app. From this folder:

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on Android, or with the Camera app on iPhone. The phone and computer need to be on the same Wi-Fi. If they are not, use `npx expo start --tunnel`.

Coach replies need the API, which is the separate `clarity-app` server. Put its public address in `.env`, for example `EXPO_PUBLIC_API_URL=https://your-aws-host`. The Groq key stays on that server, not in this app.
