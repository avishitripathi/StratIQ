# Deploying StratIQ (Vercel + Render)

## Before you start

The Firebase project in `firebase-applet-config.json` (`gen-lang-client-0658846028`) was created through Google AI Studio. Open the [Firebase Console](https://console.firebase.google.com) and check that you can access it. You need that access for the steps below.

## 1. Render (backend)

1. New → Blueprint → select `avishitripathi/StratIQ`, branch `main`.
2. Render reads `render.yaml`. When asked for `APP_URL`, enter a placeholder such as `https://example.com`.
3. Deploy, then open `https://<your-service>.onrender.com/api/health`. Expected: `{"status":"ok","service":"stratiq-api"}`.

Manual setup instead of Blueprint: Web Service, Node, root directory empty, build `npm ci`, start `npm start`, health check `/api/health`, and the variables below.

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `24` (the Firebase SDK needs 24.12+) |
| `APP_URL` | Your Vercel origin |
| `PORT` | Do not set; Render provides it |

No Gemini key or Firebase service account is needed. The server verifies ID tokens using the project ID only.

## 2. Vercel (frontend)

1. Add New → Project → import `avishitripathi/StratIQ`.
2. Framework: Vite. Node.js version: 24.x. Root directory: `./`. Build: `npm run build`. Output: `dist`. Install: `npm ci`.
3. Add `VITE_API_BASE_URL` = `https://<your-service>.onrender.com` (no `/api`).
4. Deploy.

Vite reads this variable at build time, so redeploy after changing it.

## 3. Connect the two

In Render → Environment, set `APP_URL` to your Vercel production URL, e.g. `https://stratiq.vercel.app`, then redeploy. Vercel preview URLs are blocked unless you add them, comma-separated.

## 4. Firebase Console

- Authentication → Settings → Authorized domains: add your Vercel domain (no `https://`).
- Authentication → Sign-in method: enable Email/Password and Google (set a support email).
- Authentication → Templates: check the verification and password reset emails.
- Firestore: select database `ai-studio-7bd469a0-6f17-4f38-8fe7-400d3797cb0e`, not `(default)`, and publish `firestore.rules`.
- Google Cloud Console → APIs & Services → Credentials → your browser key:
  - Website restrictions: `https://<vercel-domain>/*`, `https://gen-lang-client-0658846028.firebaseapp.com/*`, `http://localhost:3000/*`
  - API restrictions: Identity Toolkit API, Token Service API, Cloud Firestore API

## 5. Test the live site

1. Sign up with email, verify it from your inbox, then click **I Verified**.
2. Sign out, sign in with Google, and try password reset.
3. Load starter competitors, then add, edit, delete and compare.
4. Check Overview and Market Insights.
5. Generate a report and download PDF and CSV.
6. Refresh on each page and confirm you stay signed in.

## Good to know

- Render's free plan sleeps when idle, so the first request afterwards can take about a minute.
- Pages use hash URLs (`/#reports`), so refresh works; the rewrite in `vercel.json` is a fallback.
