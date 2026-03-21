# {{projectName}}

Full-stack Next.js 15 hackathon starter.

## Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 15 + App Router |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| ORM | Drizzle (schema + migrations) |
| Runtime Queries | supabase-js (RLS active) |
| State | TanStack Query v5 |
| Forms | React Hook Form + Zod |
| UI | shadcn/ui + Tailwind CSS v4 |
| AI | Vercel AI SDK + MiniMax M2.1 |
| Testing | Vitest + Playwright |

## Getting Started

### 1. Add your API keys

`.env.local` was created automatically. Fill in the values:

```bash
# Supabase — https://supabase.com > Project Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
DATABASE_URL=postgresql://postgres.your-project-id:[password]@aws-0-[region].pooler.supabase.com:6543/postgres

# AI — Vercel AI Gateway (default: MiniMax M2.1)
# Create gateway at: https://vercel.com > AI > Gateways
AI_GATEWAY_URL=https://gateway.ai.vercel.app/v1/your-team-id/your-gateway-id
AI_API_KEY=
```

### 2. Apply database migrations

```bash
pnpm db:migrate    # aplica las migraciones a la base de datos
```

### 3. Run the dev server

```bash
pnpm dev
```

## Scripts

```bash
pnpm dev             # Start dev server
pnpm build           # Production build
pnpm lint            # Lint (0 warnings allowed)
pnpm typecheck       # TypeScript check
pnpm test            # Unit tests
pnpm test:coverage   # Tests with coverage (100% required)
pnpm test:e2e        # Playwright e2e tests
pnpm db:generate     # Generate Drizzle migrations
pnpm db:migrate      # Apply migrations
```

## Environment Variables

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase > Project Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase > Project Settings > API |
| `DATABASE_URL` | Supabase > Project Settings > Database > Connection string > Session mode |
| `AI_GATEWAY_URL` | Vercel > AI > Gateways |
| `AI_API_KEY` | Your AI provider API key |
| `NEXT_PUBLIC_APP_URL` | Your deployment URL (default: `http://localhost:3000`) |

See `.env.example` for all required variables with comments.

## Architecture

Feature-based structure:
```
src/
├── app/           # Next.js routing + layouts
├── features/      # auth | chat
├── shared/        # lib | db | components/ui
└── e2e/           # Playwright tests
```

Dependency direction: `features/* → shared/*` (never reverse).

## Cursor AI Setup

Cursor rules, agents, and skills are preconfigured in `.cursor/`.

- **Rules**: always-on guardrails for coding standards, architecture, security
- **Agents**: specialized roles (technical-lead, frontend, test-qa, etc.)
- **Skills**: repeatable workflows (`/create-feature`, `/create-api-route`, etc.)
