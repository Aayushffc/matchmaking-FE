# Concord Matchmaking Platform

Internal matchmaking operations platform built with Next.js (App Router), TypeScript, Tailwind CSS, Motion, and Supabase (PostgreSQL, Authentication, and Private Storage).

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your Supabase project credentials.
3. Apply `supabase/migrations/0001_initial_schema.sql` in your Supabase SQL Editor.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Deploying to Vercel

### 1. Import Repository
Import this repository in the [Vercel Dashboard](https://vercel.com/new) (Framework Preset: **Next.js**, Root Directory: `./`).

### 2. Configure Environment Variables
Add the following variables in **Vercel Project Settings -> Environment Variables** (for Production, Preview, and Development as needed):

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase publishable / anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase secret / service role key (Server-only, keep secret) |
| `NEXT_PUBLIC_APP_URL` | Your deployed Vercel URL (`https://matchmaking-fe-mu.vercel.app/`) |
| `NEXT_PUBLIC_REQUIRE_AUTH` | Set to `true` to enforce staff login on workspace routes, or `false` for open review |

### 3. Configure Supabase Auth Redirect URLs
In **Supabase Dashboard -> Authentication -> URL Configuration**:
- Set **Site URL** to your production Vercel URL (`https://your-app.vercel.app`).
- Add `https://your-app.vercel.app/auth/callback` (and `https://*-your-scope.vercel.app/auth/callback` for previews) to **Redirect URLs**.

### 4. Apply Database Migration
Run `supabase/migrations/0001_initial_schema.sql` in the **Supabase SQL Editor** to create tables, indexes, RLS policies, and the `member-photos` storage bucket policies.

### 5. Verify Deployment
After deploying, visit `/api/health` or `/settings/matching` to confirm:
- `restReachable: true`
- `storageReady: true`
- `schemaReady: true`

## CLI Deployment (Optional)

```bash
npx vercel
npx vercel --prod
```
