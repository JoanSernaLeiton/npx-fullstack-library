---
name: discover-feature
description: Run the requirements discovery process for a new feature. Produces a functional issue in .requirements/<feature-name>.md. Use this in Conversation 1, then start a new conversation and run /build-feature. Triggers: 'new feature', 'define requirements', 'discover feature', 'I want to build'. NOT for: already-defined features (use /build-feature directly).
---

# Discover Feature Skill

> **Invoke as:** `/discover-feature <feature-description>`
> Run in **Agent mode**. After this skill completes, **start a new conversation** before running `/build-feature`.

## IMPORTANT: Token Budget

This conversation is for requirements only. Do NOT start implementation here. When done, start a fresh conversation to keep the implementation context clean.

---

## Process

### 1. Load Existing Features via MCP Memory

1. Read `package.json` to get the project name (`<project-name>`)
2. Call `search_memory` with `tags: ["project:<project-name>", "domain:features"]` to understand existing features and their relationships to the new request
3. **Fallback**: if memory service is unavailable, read `.cursor/memory/architecture-snapshot.md` → "Existing Features" section

### 2. Discovery Questions

Ask ALL of the following before writing anything. Cover at minimum questions 1–3 + any relevant ones from 4–8.

1. **Problem & audience** — "What problem does this solve? Who experiences it?"
2. **User flows** — "Walk me through the happy path. What happens on error?"
3. **Edge cases & constraints** — "What are the limits? What should NOT happen?"
4. **Field constraints** — "What are the length limits, allowed formats, required vs optional fields?"
5. **Volume & scale** — "How many records are expected? Do you need search or pagination?"
6. **File/upload specifics** — (if applicable) "What file types and size limits are allowed?"
7. **Privacy & access** — "Who can see this data? Is it per-user or shared?"
8. **Relationship to existing features** — (informed by MCP memory results) "Does this link to `<existing feature>`?"
9. **Confirm understanding** — Restate what you heard and ask for approval before writing

If the user says "just do it" without answering, document all assumptions explicitly in an `## Assumptions` section at the top of the spec.

Only after the user confirms your understanding should you produce the functional issue.

### 3. Write Functional Issue

Create `.requirements/<feature-name>.md` using this format:

```markdown
## Feature: [Feature Name]

### User Story
As a [user type], I want [goal] so that [reason].

### Acceptance Criteria
- [ ] AC1: When [user does X], they see [Y]
- [ ] AC2: When [error condition], user sees [message/state]
- [ ] AC3: [Edge case]: [expected outcome]

### Functional Test Cases
- [ ] TC1 (AC1): User does X → sees Y (happy path)
- [ ] TC2 (AC2): User triggers error → sees error message
- [ ] TC3 (AC3): Edge case behavior visible to user
```

**Rules for this format:**
- Acceptance criteria in plain functional language — no code, no implementation details
- Test cases describe what the **user sees**, not system internals
- Every acceptance criterion maps to at least one test case
- No mention of database tables, API calls, component names, or file paths
- Write requirements in the user's language; IDs (`AC1`, `TC1`) and technical terms stay in English

### 4. Store Requirement in MCP Memory

```
store_memory({
  content: "Requirement: <feature-name> — <one-line summary of what the feature does and key acceptance criteria>",
  metadata: {
    type: "architecture",
    tags: ["project:<project-name>", "domain:features", "category:requirement", "feature:<feature-name>", "status:pending-snapshot"]
  }
})
```

### 5. Hand Off

Tell the user:

> Requirements written to `.requirements/<feature-name>.md`.
>
> **Next step**: Start a new conversation and run:
> ```
> /build-feature @.requirements/<feature-name>.md
> ```

---

## Common Issues

| Problem | Cause | Fix |
|---------|-------|-----|
| User says "just do it" without answering | Wants to skip discovery | Document all assumptions in an `## Assumptions` section at the top of the spec |
| MCP memory unavailable | Service not running or not installed | Fall back to reading `.cursor/memory/architecture-snapshot.md` directly |
| Feature overlaps with existing one | Missed relationship check in Step 1 | Re-query MCP with `domain:features`, clarify scope with user before writing spec |
| User changes requirements mid-discovery | Evolving understanding | Update the spec before handing off; don't start `/build-feature` with stale requirements |

---

## Guardrails
- Always ask questions before writing — never assume requirements
- Do NOT start any implementation in this conversation
- Document all assumptions explicitly if the user skips questions
- Hand off to `/build-feature` in a fresh conversation — never chain them in the same conversation
