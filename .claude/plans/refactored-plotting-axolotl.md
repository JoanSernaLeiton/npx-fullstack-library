# Fix: drizzle-kit migrate can't read DATABASE_URL from .env.local

## Context
`drizzle-kit migrate` fails with `url: ''` because `drizzle-kit` doesn't auto-load `.env.local` files. The `drizzle.config.ts` reads `process.env["DATABASE_URL"]` which is empty at runtime since nothing loads the dotenv file.

## Solution
Update `template/drizzle.config.ts` to load `.env.local` using `dotenv/config` or Next.js's `@next/env` before accessing env vars. The simplest approach: use `dotenv` (already a transitive dep via drizzle-kit) with `@next/env` which is already available since Next.js is installed.

### Option A (recommended): Use `@next/env`
Next.js provides `@next/env` which loads `.env`, `.env.local`, etc. in the correct priority order — matching how Next.js itself loads them.

```ts
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
```

### Option B: Use `dotenv`
Add `dotenv` as a direct dependency or use the `--env-file` node flag.

## Files to modify
- `template/drizzle.config.ts` — add env loading at the top

## Verification
1. Scaffold a test app
2. Set DATABASE_URL in `.env.local`
3. Run `pnpm db:migrate` — should connect successfully
