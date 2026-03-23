---
name: security-audit
description: Run a security audit on the codebase. Checks OWASP Top 10, RLS, secrets, and dependencies.
disable-model-invocation: true
---

# Security Audit Skill

## Process

Execute all 7 audit steps from `references/audit-steps.md`:
1. Dependency audit (`pnpm audit`)
2. Secret scan (hardcoded keys)
3. RLS verification (all tables)
4. Auth coverage (routes + actions)
5. Input validation (Zod at boundaries)
6. XSS check (`dangerouslySetInnerHTML`)
7. Security headers (`next.config.ts`)

## Output Format
```
## Security Audit Report

### Critical 🔴
[findings]

### High 🟠
[findings]

### Medium 🟡
[findings]

### Low 🟢
[findings]

### Passed ✅
[clean checks]
```
