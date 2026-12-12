# Bazaro-JO Mobile App

Modern, responsive iOS & Android shopping application for **Bazaro-JO**, built with **Expo React Native (SDK 58)**, **Expo Router**, **TanStack Query**, **Zustand**, and **FlashList**.

## Features

- **Amazon & SHEIN-Inspired UX:** Floating five-tab navigation, English and Arabic shopping screens, search bar, 2-column dense product grids (`@shopify/flash-list`), split-pane category browser, swipeable PDP gallery, variant picker, and sticky Add-to-Cart / Buy-Now bar.
- **Bazaro-JO Brand System:** Teal (`#0E8984`) & Gold (`#B68F55`) palette with Light/Dark/System theme support and JOD 3-decimal tabular pricing.
- **Full Backend Integration:** Connected to `/api` endpoints for home feeds, catalog filtering, debounced search, shops, wishlist, reviews, auth (JWT + OTP), coupon validation, and cash-on-delivery checkout.
- **OTA Updates & CI/CD:** Configured with `expo-updates` and GitHub Actions (`.github/workflows/ota-update.yml`).

## Getting Started

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Set `EXPO_PUBLIC_API_URL` in `.env` to your Bazaro backend `/api` URL.
3. Install dependencies and start Expo:
   ```bash
   npm install
   npx expo start
   ```

## Automated OTA Updates (GitHub Actions)

Every push to `main` automatically publishes an OTA update to the `preview` channel via [`.github/workflows/ota-update.yml`](.github/workflows/ota-update.yml). You can also trigger it manually from the **Actions** tab to target `preview`, `production`, or `development`.

Add `EXPO_TOKEN` (your Expo Access Token from `expo.dev`) in **GitHub Repository → Settings → Environments** under both `development` (used for `preview`/`development` OTAs) and `production` (used for `production` OTAs).

## Build environments

EAS development, preview and iphone-preview builds use the EAS **development** environment. The production build uses the EAS **production** environment. OTA updates use the same mapping, with preview updates delivered on the preview channel.

Set `EXPO_PUBLIC_API_URL` as a plaintext project variable in EAS for each environment. Use `https://bazaro-api.onrender.com/api` for development. Set the production variable to the production API URL before building or publishing production. This URL is embedded in the app and must not contain credentials.

For local development, copy `.env.example` to `.env`. Local development falls back to localhost when no API URL is set. Builds and updates require the selected EAS environment to provide an API URL.
