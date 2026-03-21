---
name: review-branch
description: Review current branch changes against develop. Runs full code quality checklist.
disable-model-invocation: true
---

# Review Branch Skill

## Process

### 1. Get Changes
```bash
git diff develop...HEAD
```
Or for a specific branch:
```bash
git diff develop...<branch-name>
```

### 2. Check Each Changed File Against:

#### Code Quality
- Zero `any` types
- Zero comments
- Functions ≤ 20 lines, files ≤ 200 lines
- No magic numbers/strings

#### Tests
- Test files exist for every changed source file
- Tests cover new code paths
- No implementation-detail testing

#### Architecture
- Correct imports (features → shared only)
- Server Actions for mutations
- Edge runtime on AI routes

#### Security
- Input validation at boundaries
- Auth checks present
- No exposed secrets

### 3. Generate Report
```
## Branch Review: <branch-name>

### Changed Files
- [list each file]

### Issues Found
- [file:line]: [issue] → [fix]

### Verdict: PASS / FAIL
```

### 4. Run Automated Checks
```bash
pnpm lint
pnpm typecheck
pnpm test:coverage
```
