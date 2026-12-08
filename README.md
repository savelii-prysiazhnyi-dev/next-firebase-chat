# Next Firebase Chat

A real-time chat application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Firebase** (Authentication, Cloud Firestore, and Cloud Storage) supporting text, image uploads, and emojis.

## Features

- **Firebase Authentication:** Email/password registration and login with persistent `onAuthStateChanged` session handling and customizable profile avatars.
- **Real-Time Cloud Firestore:** Live `onSnapshot` subscriptions for the user directory, chatrooms, and ordered message timelines with deterministic 1-on-1 room IDs (`uidA_uidB`).
- **Media & Emojis:** Firebase Storage resumable image uploads with live progress bar, preview modal, and a lazy-loaded emoji picker.
- **Editorial Monochrome UI:** Soft sage-teal backdrop, warm-cream shell, high-contrast obsidian vs. crisp-white bubbles, and responsive mobile navigation.
- **Vercel Deployment Ready:** Includes `vercel.json` with Next.js framework config, `pnpm` build pipeline, and security headers.

## Environment Variables (`.env.local`)

Copy the example template and fill in your Firebase project keys (from **Firebase Console → Project Settings → Your Apps → Web App**):

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"
```

Make sure **Authentication (Email/Password)**, **Cloud Firestore**, and **Cloud Storage** are enabled in your Firebase project.

## Firestore Composite Index

The real-time message query filters by `chatRoomId` and orders by `time` ascending:

- **Collection:** `messages`
- **Fields:** `chatRoomId` (Ascending), `time` (Ascending)

Firebase Console automatically provides a one-click link to create this index on the first query if not created manually.

## Local Development

```bash
pnpm install
pnpm dev
```

## Deployment (Vercel)

1. Import this repository in Vercel.
2. Add the six `NEXT_PUBLIC_FIREBASE_*` environment variables in Vercel Project Settings.
3. Deploy — `vercel.json` configures `pnpm` and security headers automatically.

## Documentation

- [Firebase Production Guide (Auth, Firestore, Storage & Security Rules)](./docs/firebase-guide.md)
