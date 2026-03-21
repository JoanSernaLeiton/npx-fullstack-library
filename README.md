# nextjs-hackathon-stack

> Scaffold a full-stack Next.js 15 hackathon starter in one command.

```bash
npx nextjs-hackathon-stack my-app
```

## What you get

| Layer | Tool |
|---|---|
| Framework | Next.js 15 + App Router |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (`@supabase/ssr`) |
| ORM | Drizzle + drizzle-zod (schema + migrations) |
| Runtime Queries | supabase-js (RLS active) |
| Client State | TanStack Query v5 |
| Validation | Zod (auto-generated via drizzle-zod) |
| Forms | React Hook Form + Zod resolver |
| UI | shadcn/ui + Tailwind CSS v4 |
| AI Streaming | Vercel AI SDK + AI Gateway |
| LLM | Google Gemini 2.0 Flash (`google/gemini-2.0-flash`) |
| Testing | Vitest + React Testing Library + Playwright |

## Quick start

```bash
# Create project
npx nextjs-hackathon-stack my-app
cd my-app

# .env.local was created automatically — fill in your keys:
#   NEXT_PUBLIC_SUPABASE_URL      → supabase.com > Project Settings > API
#   NEXT_PUBLIC_SUPABASE_ANON_KEY → supabase.com > Project Settings > API
#   DATABASE_URL                  → supabase.com > Project Settings > Database
#   AI_GATEWAY_URL                → vercel.com > AI > Gateways

npm run dev
```

## Options

```bash
npx nextjs-hackathon-stack my-app --skip-install
```

| Flag | Description |
|---|---|
| `--skip-install` | Skip `npm install` and `shadcn/ui` init |

## Features

- **Auth** — Email/password login with Supabase Auth, Server Actions, protected routes
- **AI Chat** — Streaming chat with Gemini 2.0 Flash via Vercel AI Gateway (Edge runtime)
- **TDD-ready** — 100% coverage enforced, Vitest + Playwright preconfigured
- **Cursor AI** — Rules, agents, and skills preconfigured for the full stack

## Architecture

Feature-based structure:

```
src/
├── app/           # Next.js routing + layouts
├── features/
│   ├── auth/      # Login form, server actions, session hook
│   └── chat/      # AI chat (streaming)
├── shared/
│   ├── lib/       # Supabase clients, AI
│   ├── db/        # Drizzle schema + migrations
│   └── components/# Providers + shadcn/ui
└── e2e/           # Playwright e2e tests
```

## License

MIT
