# Dripster 2.0

Modern fashion e-commerce app built with React, TypeScript, Vite, Firebase Authentication, Express, and Supabase.

## Run locally

Install dependencies with `npm install`, then copy `client/.env.example` to `client/.env` and `server/.env.example` to `server/.env`. Fill in the project values and start the app with `npm run dev`.

## Deploy to Vercel

Import this repository in Vercel and keep the project root at the repository root. Vercel builds the Vite client and deploys the Express API as a serverless function. The included `vercel.json` sends client routes to the SPA and API requests to `api/[...path].ts`.

During project setup, add these nine variables in **Environment Variables** (or later from **Project → Settings → Environment Variables**):

- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Supabase anon/publishable key (public client configuration)
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase secret/service-role key (server-only; never prefix with `VITE_`)
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

The Supabase URL and Firebase project ID are each entered once: the API reuses `VITE_SUPABASE_URL` and `VITE_FIREBASE_PROJECT_ID`. For a simple production setup, select **Production** for each variable. Vite embeds `VITE_*` values into the browser build; these are public Firebase client settings and Supabase's publishable key. Only the Supabase secret/service-role key is confidential and it is read by the server function.

Before using the store, run `supabase/migrations/20261126000000_store_tables.sql` in the Supabase SQL Editor. In Firebase Console, enable Google under **Authentication → Sign-in method**. After the first Vercel deployment, add its exact domain under **Authentication → Settings → Authorized domains**.

The server verifies Firebase ID tokens and uses the existing `users`, `addresses`, `orders`, `wishlist`, and `wardrobe` tables through Supabase. The migration adds Firebase account linking to `users`, creates `wardrobe` only if missing, and secures private tables. Cart contents stay in the browser until checkout; checkout currently supports Cash on Delivery, so the app does not collect or store card details.

## Local environment files

`client/.env` and `server/.env` are ignored by Git. Use the example files as templates and never commit real credentials.
