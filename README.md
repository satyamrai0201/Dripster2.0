# Dripster 2.0

Modern fashion e-commerce app built with React, TypeScript, Vite, Firebase Authentication, Express, and Supabase.

## Run locally

Install dependencies with `npm install`, then copy `client/.env.example` to `client/.env` and `server/.env.example` to `server/.env`. Fill in the project values and start the app with `npm run dev`.

## Deploy to Vercel

Import this repository in Vercel and keep the project root at the repository root. Vercel builds the Vite client and deploys the Express API as a serverless function. The included `vercel.json` sends client routes to the SPA and API requests to `api/[...path].ts`.

In **Vercel → Project → Settings → Environment Variables**, add:

- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Supabase anon/publishable key (public client configuration)
- `SUPABASE_URL`: same Supabase project URL (private server configuration)
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service-role/secret key (server-only; never prefix with `VITE_`)
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `FIREBASE_PROJECT_ID`: same value as `VITE_FIREBASE_PROJECT_ID`

Set the `VITE_*` variables for **Production, Preview, and Development** as appropriate. Vite embeds `VITE_*` values into the browser build; these are public Firebase client settings and Supabase's publishable key. Only the Supabase service-role key is confidential and it is read by the server function.

Before using the store, run `supabase/migrations/20261126000000_store_tables.sql` in the Supabase SQL Editor. In Firebase Console, enable Google under **Authentication → Sign-in method**. After the first Vercel deployment, add its exact domain under **Authentication → Settings → Authorized domains**.

The server verifies Firebase ID tokens and stores account, address, order, wishlist, and wardrobe data through Supabase. Checkout currently supports Cash on Delivery; online payment details are not collected.

## Local environment files

`client/.env` and `server/.env` are ignored by Git. Use the example files as templates and never commit real credentials.
