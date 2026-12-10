# Clarity

This repository is the Expo Go app. From this folder:

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on Android, or with the Camera app on iPhone. The phone and computer need to be on the same Wi-Fi. If they are not, use `npx expo start --tunnel`.

The companion needs a network connection. Coach replies need the API running and `EXPO_PUBLIC_API_URL` in `.env` set to your computer's LAN address, for example `http://192.168.1.20:3000`.
