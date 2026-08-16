# Supabase Setup

DebtEase uses Supabase for auth and Postgres storage. This gate ships three
migrations that create the schema, lock it down with Row Level Security, and
auto-provision a `profiles` row for every new user.

## 1. Create a project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In **Project Settings → API**, copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon / publishable key** → `VITE_SUPABASE_PUBLISHABLE_KEY`
3. Copy `.env.example` to `.env` and fill in both values.

The anon/publishable key is safe to ship in frontend code — it identifies
the project, not a privileged user. Row Level Security (below) is what
actually restricts what any given request can read or write. Never put the
`service_role` key in frontend code.

## 2. Run the migrations

Migrations live in `supabase/migrations/`, applied in order:

- `0001_init.sql` — creates `profiles`, `income_sources`, `expenses`, `debts`,
  `debt_payments`, `payoff_plans`, with constraints and indexes.
- `0002_rls.sql` — enables Row Level Security and adds `select/insert/update/delete`
  policies on every table, scoped to `(select auth.uid()) = user_id`.
- `0003_handle_new_user.sql` — trigger that creates a `profiles` row whenever
  a new `auth.users` row is created (so the app can always assume a profile exists).

**Option A — SQL Editor (no CLI needed):**
Open your project's SQL Editor in the Supabase dashboard and run the three
files in order (0001, then 0002, then 0003). Paste each file's contents and
click Run.

**Option B — Supabase CLI:**
```bash
supabase link --project-ref <your-project-ref>
supabase db push
```
This requires `supabase login` and your database password (Project Settings → Database).

## 3. Verify RLS is isolating users correctly

Row Level Security is the only thing standing between one user's financial
data and another's, so verify it directly rather than trusting the policy
definitions alone:

1. Sign up two test accounts (e.g. `test-a@example.com`, `test-b@example.com`) through the app.
2. As user A, add a debt on `/app/debts`.
3. In the Supabase SQL Editor, run as the `postgres` role (bypasses RLS, for setup checks only):
   ```sql
   select id, user_id, name from public.debts;
   ```
   Confirm user A's debt row has the correct `user_id`.
4. The real test is from the app, not the SQL Editor (which runs as a superuser and bypasses RLS
   by default): log in as user B in a second browser/incognito window and confirm `/app/debts`
   shows zero debts — user B must never see user A's row.
5. Optional deeper check — call the REST API directly with user B's access token and confirm a
   direct fetch of user A's `debts.id` returns no rows:
   ```bash
   curl "https://<project-ref>.supabase.co/rest/v1/debts?id=eq.<user-a-debt-id>" \
     -H "apikey: <anon-key>" \
     -H "Authorization: Bearer <user-b-access-token>"
   # Expect: []
   ```

## 4. Auth email settings

By default, Supabase requires email verification before a user can sign in
(`signUp` returns a session-less user until the link is clicked). For local
development, **Authentication → Providers → Email** lets you disable
"Confirm email" if you want faster iteration — re-enable it before real
users sign up.

The password-reset flow redirects to `${origin}/reset-password` (see
`src/hooks/AuthContext.jsx`). In **Authentication → URL Configuration**, add
your dev URL (e.g. `http://localhost:5173`) and production URL to the
allowed Redirect URLs list, or the reset link will fail.
