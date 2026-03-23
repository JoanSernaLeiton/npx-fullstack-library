---
name: create-feature
description: Scaffold a new feature following TDD and project conventions. Use when starting a new feature or user story.
---

# Create Feature Skill

> **Invoke as:** `/create-feature @.requirements/<feature-name>.md`
> This skill is orchestrated by the `@technical-lead` agent — do NOT add `use @technical-lead` to the invocation, it is redundant.

## IMPORTANT: Run this in a FRESH conversation

If this conversation already contains requirements gathering (BI agent output), **start a new conversation** before running `/create-feature`. Reusing the same context risks hitting the token limit mid-implementation.

If context usage exceeds 60% at any point during this skill, stop and tell the user to continue in a new conversation, referencing this plan file.

---

## Process

### 1. Requirements First
- Check `.requirements/` for an existing functional issue
- If a spec exists, read it and proceed to Step 2
- **If no spec exists, call @business-intelligence** to run the discovery process and produce a functional issue in `.requirements/<feature-name>.md`
- Wait for the functional issue to be written and confirmed by the user before proceeding to Step 2

### 2. Read the Architecture Snapshot

Read `.cursor/memory/architecture-snapshot.md`. This tells you:
- Which shadcn/ui components are already installed (no need to `shadcn add` duplicates)
- The current DB schema (what tables exist, what to extend)
- Existing features and their paths (avoid recreating patterns)
- Canonical pattern references (copy from these, do not reinvent)

### 3. Create Feature Structure
```
src/features/<feature-name>/
├── components/
├── actions/
├── queries/
├── hooks/
├── api/
├── lib/
└── __tests__/
```

### 4. Pre-Test Setup (do this before writing any tests)

Update `vitest.config.ts` to exclude files that cannot be meaningfully tested in jsdom:
- Drizzle schema file(s) (`src/shared/db/schema.ts`)
- Pure type-only files (no runtime logic)
- Portal/browser-API-dependent UI wrappers (e.g., `src/shared/components/ui/sonner.tsx`)

```typescript
// vitest.config.ts — add to coverage.exclude before writing tests
exclude: [
  "src/shared/db/schema.ts",
  "src/shared/components/ui/sonner.tsx",
]
```

Configuring exclusions upfront prevents reactive coverage fixes mid-implementation.

### 5. TDD: RED Phase

Write ALL test files first — zero implementation code at this stage:
- `__tests__/<component>.test.tsx` — component tests
- `__tests__/use-<feature>.test.ts` — hook tests (if applicable)
- `__tests__/<action>.action.test.ts` — action tests (see `references/server-action-test-template.md`)
- `__tests__/<feature>.queries.test.ts` — query tests

Import mock helpers from `@/shared/test-utils/supabase-mock` — do not inline mock chains.

**BLOCKING GATE — do not proceed until this passes:**
Run `pnpm test:unit` and paste the output here. All new tests must **FAIL** (red). If any new test passes without implementation, the test is wrong — fix it before continuing.

### 6. TDD: GREEN Phase

Launch **@backend and @frontend in parallel** — they work on independent files:

| @backend handles | @frontend handles |
|-----------------|-------------------|
| `actions/` | `components/` |
| `queries/` | `page.tsx` |
| `schema.ts` changes | shadcn component installs |
| RLS policies | Loading/empty states |

Do NOT serialize these — they touch different files.

**BLOCKING GATE — do not proceed until this passes:**
Run `pnpm test:unit` and paste the output. All tests must **PASS** (green).

### 7. Refactor
Clean up while keeping tests green.

### 8. Verify & Self-Check

Run all three and paste output:
```bash
pnpm test:coverage   # Must show 100% across all metrics
pnpm lint            # Must pass with 0 warnings
pnpm typecheck       # Must pass with 0 errors
```

Before moving to the review gate, verify manually:
- [ ] No `any` types: `grep -r ": any" src/features/<feature>/`
- [ ] No `eslint-disable` comments
- [ ] All UI text in Spanish, all `it()`/`describe()` text in English
- [ ] No file over 200 lines
- [ ] No function over 20 lines
- [ ] AAA pattern (`// Arrange`, `// Act`, `// Assert`) in every test
- [ ] `ActionResult` returned from every Server Action mutation
- [ ] Toast feedback (`toast.success` / `toast.error`) for every mutation
- [ ] RLS policies written for every new table

### 9. Review Gate

Run @code-reviewer and @security-researcher **in parallel** on the changed files. Fix any findings before marking the feature complete.

This step is not optional. The feature is not done until both reviewers pass.

### 10. Update Architecture Snapshot

Update `.cursor/memory/architecture-snapshot.md`:
- Add new DB tables to the schema table
- Add new shadcn components to the installed list
- Add the new feature to the Existing Features table
- Add any new canonical pattern references that differ from existing ones

---

## Guardrails
- NEVER start implementation before the RED gate is confirmed with actual test output
- 100% coverage before marking done
- Follow `features/* → shared/*` dependency direction
- RLS is mandatory for every new table — not a post-step
