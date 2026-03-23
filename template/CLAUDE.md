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

- **New feature**: requirements (`business-intelligence`) → task breakdown (`technical-lead`) → tests first (`test-qa`) → implementation (`backend` + `frontend` **in parallel**) → review (`code-reviewer` + `security-researcher` **in parallel**)
- **Bug fix**: reproduce with failing test (`test-qa`) → fix (`backend`/`frontend`) → review (`code-reviewer`)
- **Refactor**: plan (`technical-lead`) → implement (`backend`/`frontend`) → verify (`test-qa`) → review (`code-reviewer`)

## Recommended: 2-Conversation Workflow for New Features

Split new feature work across two conversations to avoid context exhaustion (hitting >80% context mid-implementation):

**Conversation 1 — Requirements** (low context, can be discarded after)
```
@business-intelligence → write .requirements/<feature-name>.md → confirm with user
```

**Conversation 2 — Implementation** (fresh context, reads spec from file)
```
/create-feature  →  reads .requirements/<feature-name>.md  →  full TDD pipeline
```

The `/create-feature` skill reads the requirements file directly, so the BI conversation history is not needed during implementation. This keeps each conversation well under 50% context usage.

# File Naming

- Server Actions: `name.action.ts` with `"use server"` at top
- React hooks: `use-name.ts`
- Components: PascalCase `.tsx`
- Tests: colocated in `__tests__/`, named `name.test.ts`

# MCP Memory Service

This project uses [mcp-memory-service](https://github.com/doobidoo/mcp-memory-service) for persistent semantic memory across sessions.
Config is shared via `.cursor/mcp.json` (symlinked to `.mcp.json`).

If not installed automatically during scaffolding:
```bash
pip install mcp-memory-service
```

# Maintenance Notes
