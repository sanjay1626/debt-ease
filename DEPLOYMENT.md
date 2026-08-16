# Deployment

This covers deploying the current gate (public calculator + auth + persisted
debts). It is not yet a full production launch checklist — see the Roadmap in
[README.md](README.md) for what's still missing before a public launch
(income/expenses, Safe-to-Pay, strategies, settings, real legal pages).

## 1. Supabase (once, or per environment)

Follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md): create the project, run the
three migrations in `supabase/migrations/`, and confirm RLS isolates users.
Use separate Supabase projects for staging and production if you need both.

## 2. Environment variables

The frontend needs, at build time:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Set these in your hosting provider's environment/config (e.g. Vercel/Netlify
project settings) — do not commit `.env`.

In Supabase's **Authentication → URL Configuration**, add your deployed
origin (e.g. `https://your-app.example.com`) to the allowed Redirect URLs,
or password-reset links will fail in production.

## 3. Build and deploy

```bash
npm install
npm run build   # outputs to dist/
```

`dist/` is a static site — deploy it to any static host (Vercel, Netlify,
Cloudflare Pages, S3+CloudFront, etc.). Configure the host to serve
`index.html` for unknown paths (SPA fallback), since routing is client-side
(react-router). `vercel.json` at the repo root already does this for Vercel;
other hosts need the equivalent rewrite rule configured manually.

## Pre-launch checklist

- [ ] `npm run lint`, `npm run test`, `npm run build` all pass
- [ ] Supabase migrations applied to the production project
- [ ] RLS verified (see SUPABASE_SETUP.md)
- [ ] Redirect URLs configured for the production origin
- [ ] "Confirm email" enabled in Supabase Auth settings (required in production)
- [ ] No `.env` file committed to version control
- [ ] `/privacy` and `/terms` contain real beta-stage policies (not placeholder
      text), but haven't had a lawyer's review — fine for a small beta,
      worth a real legal review before a public launch

Remaining launch-readiness items (Stripe/Plaid exclusions, full financial
disclaimers, delete-account flow, etc.) are tracked against the phases not
yet built — do not treat this document as launch-complete.
