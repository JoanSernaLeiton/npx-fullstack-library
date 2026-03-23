@AGENTS.md
@.claude/rules/general.mdc
@.claude/rules/architecture.mdc
@.claude/rules/coding-standards.mdc

# Context-Specific Rules

Read these rules when working on related files:
- Data fetching (components, queries, hooks, actions): `.claude/rules/data-fetching.mdc`
- Security (actions, API routes, auth, config): `.claude/rules/security.mdc`
- Components (UI, shadcn/ui, Tailwind): `.claude/rules/components.mdc`
- Forms: `.claude/rules/forms.mdc`
- Migrations: `.claude/rules/migrations.mdc`
- Next.js specifics: `.claude/rules/nextjs.mdc`
- Supabase (Drizzle, RLS, repository pattern): `.claude/rules/supabase.mdc`
- Testing: `.claude/rules/testing.mdc`

# Agent Workflow

This project uses specialist agents in `.claude/agents/`. Follow the technical-lead workflow:

- **New feature**: requirements (`business-intelligence`) → task breakdown (`technical-lead`) → tests first (`test-qa`) → implementation (`backend`/`frontend`) → review (`code-reviewer`) → security (`security-researcher`)
- **Bug fix**: reproduce with failing test (`test-qa`) → fix (`backend`/`frontend`) → review (`code-reviewer`)
- **Refactor**: plan (`technical-lead`) → implement (`backend`/`frontend`) → verify (`test-qa`) → review (`code-reviewer`)

# File Naming

- Server Actions: `name.action.ts` with `"use server"` at top
- React hooks: `use-name.ts`
- Components: PascalCase `.tsx`
- Tests: colocated in `__tests__/`, named `name.test.ts`

# Maintenance Notes
