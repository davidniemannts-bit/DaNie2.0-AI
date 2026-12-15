# DaNie2.0 AI

Modern responsive AI chat web app with real account registration, login, email verification, password reset and private chat history.

## 1. Configure Supabase authentication

1. Create a project at https://supabase.com/.
2. In **Project Settings → API**, copy the Project URL and the anon/publishable key.
3. Edit `config.js` and replace the two `YOUR_...` placeholders.
4. In Supabase **Authentication → URL Configuration**, set your deployed site as the Site URL and add it to Redirect URLs.
5. In **Authentication → Providers → Email**, keep Email enabled. Enable email confirmation if you want verified email addresses before sign-in.

The browser key is a public anon/publishable key, not a secret. Never use a `service_role` key in frontend code.

## 2. Create private chat storage

Open Supabase **SQL Editor**, paste all of `supabase-schema.sql`, and run it. The table uses Row Level Security policies so each signed-in user can access only their own chats.

## 3. Run / deploy

Open `index.html` through a local static server or deploy the repository with GitHub Pages (Settings → Pages → Deploy from a branch → `main` → `/(root)`). Use HTTPS for deployed sites.

## 4. Connect the actual AI

Authentication and per-user chat storage work independently from the AI model. For real model responses, deploy a backend endpoint and set `AI_ENDPOINT` in `config.js` to that URL. The endpoint receives JSON `{ "messages": [...] }` and a Supabase access token in the Authorization header; it should validate the token server-side and return JSON `{ "reply": "..." }`.

**Important:** Do not call an AI provider directly from this public browser app with a secret API key. Keep provider keys in backend environment variables. The chat UI deliberately does not store or expose an AI provider key.

## Features

- Modern responsive dark interface
- Real Supabase email/password sign-up and sign-in
- Email confirmation flow and password reset
- Session persistence and sign-out
- Private, account-scoped chat history with Supabase Row Level Security
- Backend-ready AI endpoint integration
