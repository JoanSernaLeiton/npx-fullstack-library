@AGENTS.md

# Architecture

Feature-based structure: `src/features/* → src/shared/*` (never reverse).

- **Drizzle** = schema + migrations ONLY. Never use Drizzle for runtime queries.
- **supabase-js** = all runtime queries. RLS is always active.
- **Zod schemas** for DB types: auto-generate via `drizzle-zod`, never write manually.
- **Migrations** are auto-generated — NEVER write/edit SQL files in `src/shared/db/migrations/` directly. Use `pnpm db:generate` + `pnpm db:migrate`.

# Testing

- 100% coverage required — `pnpm test:coverage` must pass
- AAA pattern (Arrange / Act / Assert) in every test
- Mock only external boundaries (Supabase, HTTP, DB) — never mock internal code
