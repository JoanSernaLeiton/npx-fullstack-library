# {{projectName}}

Full-stack Next.js 16 hackathon starter with pre-built auth and todos.

## Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 16 + App Router |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| ORM | Drizzle (schema + migrations) |
| Runtime Queries | supabase-js (RLS active) |
| State | TanStack Query v5 |
| Forms | React Hook Form + Zod |
| UI | shadcn/ui + Tailwind CSS v4 |
| Testing | Vitest + Playwright |
| Code Quality | ESLint 9 + Husky + lint-staged |

## Getting Started

### 1. Add your API keys

`.env.local` was created automatically. Fill in the values:

```bash
# Supabase — https://supabase.com > Project Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
DATABASE_URL=postgresql://postgres.your-project-id:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
```

### 2. Apply database migrations

```bash
pnpm db:migrate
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
pnpm lint:fix        # Lint and auto-fix
pnpm typecheck       # TypeScript check
pnpm test            # Unit tests
pnpm test:unit       # Unit tests (verbose)
pnpm test:watch      # Watch mode
pnpm test:coverage   # Tests with coverage (100% required)
pnpm test:e2e        # Playwright e2e tests
pnpm db:generate     # Generate Drizzle migrations from schema
pnpm db:migrate      # Apply migrations to database
pnpm db:pull         # Introspect DB and generate schema
pnpm db:push         # Push schema directly (dev only)
pnpm db:studio       # Open Drizzle Studio GUI
```

## Environment Variables

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase > Project Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase > Project Settings > API |
| `DATABASE_URL` | Supabase > Project Settings > Database > Connection string > Session mode |
| `NEXT_PUBLIC_APP_URL` | Your deployment URL (default: `http://localhost:3000`) |

See `.env.example` for all required variables with comments.

## Architecture

Feature-based structure:

```
src/
├── app/           # Next.js routing + layouts
├── features/
│   ├── auth/      # Email+password login, logout, session hook, protected routes
│   └── todos/     # CRUD server actions, add form, todo list
├── shared/        # lib | db | components/ui
└── e2e/           # Playwright tests
```

Dependency direction: `features/* → shared/*` (never reverse).

## Pre-commit Hooks

Husky runs `vitest --coverage` on every commit. The commit is blocked if coverage drops below 100%.

## Cursor AI Setup

Cursor rules, agents, and skills are preconfigured in `.cursor/`:

- **Rules** (11): always-on guardrails for coding standards, architecture, security, and more
- **Agents** (7): specialized roles (technical-lead, frontend, backend, test-qa, etc.)
- **Skills** (4): repeatable workflows (`/create-feature`, `/create-api-route`, `/review-branch`, `/security-audit`)
