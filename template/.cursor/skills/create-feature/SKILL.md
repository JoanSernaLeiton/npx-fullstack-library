---
name: create-feature
description: Scaffold a new feature following TDD and project conventions. Use when starting a new feature or user story.
---

# Create Feature Skill

## Process

### 1. Requirements First
- Check `.requirements/` for existing spec
- If none exists, ask the user to describe the feature
- Document in `.requirements/<feature-name>.md` using the Given/When/Then template

### 2. Create Feature Structure
```
src/features/<feature-name>/
├── components/
├── actions/
├── hooks/
├── api/
└── __tests__/
```

### 3. TDD: RED Phase
Write ALL test files first:
- `__tests__/<component>.test.tsx` — component tests
- `__tests__/use-<feature>.test.ts` — hook tests
- `__tests__/<action>.test.ts` — action tests

Run `pnpm test:unit` — all tests must FAIL (RED).

### 4. TDD: GREEN Phase
Implement minimum code to pass each test:
- Components → actions → hooks → API routes

Run `pnpm test:unit` — all tests must PASS (GREEN).

### 5. Refactor
Clean up while keeping tests green.

### 6. Verify
```bash
pnpm test:coverage   # Must show 100%
pnpm lint            # Must pass with 0 warnings
pnpm typecheck       # Must pass with 0 errors
```

## Guardrails
- NEVER start implementation before tests exist
- 100% coverage before marking done
- Follow `features/* → shared/*` dependency direction
