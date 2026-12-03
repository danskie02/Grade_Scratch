# GradeScratch

Scratch-ticket style web app for revealing tentative course grades. Built with Next.js, TypeScript, and Supabase (PostgreSQL). Intended for deployment on Render.

## Features

- Student + admin login (username, student ID, password)
- Admin creates students, resets passwords, and enters four grade components on a **1.0–5.0** scale (1.0 best)
- Canvas scratch-off reveal for Class Participation, Quizzes, Major Examinations, and Weighted Grade
- HTTP-only JWT session cookies; passwords stored as bcrypt hashes

## Quick start

### 1. Create the Supabase database

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** → New query.
3. Paste and run everything in [`supabase/schema.sql`](supabase/schema.sql).

That creates the `users` and `grades` tables, enables RLS (server-only access via the service role key), and seeds an admin account:

| Field | Value |
| --- | --- |
| Username | `admin` |
| Student ID | `ADMIN001` |
| Password | `changeme123` |

Change this password after first login (or update the hash in SQL before seeding).

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in:

```bash
cp .env.example .env.local
```

From Supabase **Project Settings → API**:

- `SUPABASE_URL` — Project URL
- `SUPABASE_SERVICE_ROLE_KEY` — **service_role** key (server only; never expose to the browser)

Also set:

- `JWT_SECRET` — random string, at least 32 characters

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Render

1. Push this repo to GitHub (or connect the folder another way).
2. Create a **Web Service** on Render.
3. Settings:
   - **Build command:** `npm install && npm run build`
   - **Start command:** `npm start`
4. Add the same env vars as `.env.local` (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`).

HTTPS is provided by Render.

## Project layout

```
src/app/login          Login page
src/app/student        Scratch-ticket grade reveal
src/app/admin          Admin dashboard
src/app/api            Auth + admin + student APIs
src/components         UI (scratch canvas, admin forms)
supabase/schema.sql    Database setup
```

## Notes

- Auth is custom (not Supabase Auth). The Next.js server uses the Supabase service role key for all DB access.
- Students can only load their own grades through `/api/student/grades` and the student page (session-scoped).
- Scratch progress is in-memory only; refreshing the page hides panels again.
