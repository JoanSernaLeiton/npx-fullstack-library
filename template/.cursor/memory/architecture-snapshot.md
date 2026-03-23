# Architecture Snapshot

> Auto-updated after each feature. Agents MUST read this before exploring the codebase.

## Installed shadcn/ui Components

button, card, input, label, spinner

_Add new components here after `shadcn add <component>`_

## DB Schema

| Table | Columns |
|-------|---------|
| `profiles` | id (uuid PK), email (text unique), createdAt, updatedAt |
| `todos` | id (uuid PK), userId (uuid), title (text), completed (bool), createdAt |

_Add new tables here after `pnpm db:generate && pnpm db:migrate`_

## Existing Features

| Feature | Path | Description |
|---------|------|-------------|
| auth | `src/features/auth/` | Login/logout, cookie-based sessions via Supabase |
| todos | `src/features/todos/` | CRUD todos with Supabase RLS |

_Add new features here after implementation_

## Canonical Pattern References

Read these files to understand the project's proven patterns before writing new code:

| Pattern | File |
|---------|------|
| Server Action | `src/features/todos/actions/todos.action.ts` |
| Query (repository) | `src/features/todos/queries/todos.queries.ts` |
| Client component | `src/features/todos/components/todo-list.tsx` |
| Action test | `src/features/todos/__tests__/todos.action.test.ts` |
| Component test | `src/features/todos/__tests__/todo-list.test.tsx` |
| Supabase mock chain | `src/shared/test-utils/supabase-mock.ts` |

## Key Rules (summary)

- Runtime queries: Supabase client only — Drizzle is schema/migrations only
- All mutations: Server Actions returning `ActionResult` from `@/shared/lib/action-result`
- Auth check first in every Server Action: `supabase.auth.getUser()`
- Toast feedback required for every mutation (success + error) via `sonner`
- RLS must be enabled on every table before a feature is considered complete
- UI text: Spanish | Code-level text: English (test descriptions, variable names)
- 100% test coverage — no exceptions
