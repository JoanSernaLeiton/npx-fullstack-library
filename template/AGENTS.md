<!-- BEGIN:nextjs-agent-rules -->

# Next.js: ALWAYS read docs before coding

Before any Next.js work, find and read the relevant doc in `node_modules/next/dist/docs/`. Your training data is outdated — the docs are the source of truth.

<!-- END:nextjs-agent-rules -->

# Environment variables

Read `.env.example` for the full list. Key vars:

| Variable | Visibility | Where to get it |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + Server | Supabase > Project Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + Server | Supabase > Project Settings > API |
| `DATABASE_URL` | Server only | Supabase > Project Settings > Database > Connection string (Session mode) |

- `NEXT_PUBLIC_*` vars are safe to expose to the browser — they are public by design
- Never add `NEXT_PUBLIC_` prefix to secret keys (`DATABASE_URL`, `AI_API_KEY`)
- `.env.local` is gitignored — never commit real credentials

# Migrations

Migration files in `src/shared/db/migrations/` are auto-generated. NEVER create, edit, or delete them directly.
- Edit schema: `src/shared/db/schema.ts`
- Generate migration: `pnpm db:generate`
- Apply migration: `pnpm db:migrate`
- Push schema (dev only): `pnpm db:push`
