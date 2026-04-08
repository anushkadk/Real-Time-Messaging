# Real-Time Messaging Module

This workspace contains a complete real-time messaging module with a Node.js/Express backend, Socket.io real-time events, Firebase Firestore persistence, Firebase push notifications, and a React frontend.

## Structure

- `server/` — Node.js backend API, Socket.io, Firebase Firestore models, JWT auth, Firebase notifications
- `client/` — React chat application with one-to-one and group messaging, rich media, dark mode

## Setup

### 1. Install dependencies

```bash
cd server
npm install
cd ../client
npm install
```

### 2. Environment variables

Copy the example `.env.example` files in both the `server/` and `client/` folders and fill values.

- `server/.env.example` includes:
  - `JWT_SECRET`
  - `SERVER_URL`
  - Firebase service account values: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_SERVICE_ACCOUNT_PATH`
- `client/.env.example` includes Firebase config for web push:
  - `REACT_APP_FIREBASE_API_KEY`
  - `REACT_APP_FIREBASE_AUTH_DOMAIN`
  - `REACT_APP_FIREBASE_PROJECT_ID`
  - `REACT_APP_FIREBASE_STORAGE_BUCKET`
  - `REACT_APP_FIREBASE_MESSAGING_SENDER_ID`
  - `REACT_APP_FIREBASE_APP_ID`
  - `REACT_APP_FIREBASE_VAPID_KEY`

### 3. Run services

Terminal 1:
```bash
cd server
npm run dev
```

Terminal 2:
```bash
cd client
npm start
```

## Notes

- Backend supports JWT authentication, chat and message CRUD, upload endpoint, and rich socket events.
- Frontend uses React, Socket.io client, auto-scroll, theme toggle, media attachments, typing indicators, and notifications.
- Firebase is integrated in the backend for push notifications using Firebase Admin SDK.
