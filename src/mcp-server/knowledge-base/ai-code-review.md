---
title: AI-Assisted Code Review
tags: [review, ai, quality]
summary: Using AI tools effectively in code review workflows.
---

# AI-Assisted Code Review

AI code review tools can catch bugs, suggest improvements, and enforce consistency. But they work best when humans remain in the loop for architectural and design decisions.

## What AI Reviews Well

- **Pattern matching**: Detecting common anti-patterns, security vulnerabilities, and style violations across large codebases.
- **Consistency**: Ensuring naming conventions, error handling patterns, and API contracts are uniform.
- **Documentation gaps**: Identifying undocumented public APIs, missing parameter descriptions, and outdated comments.
- **Test coverage**: Suggesting missing test cases for edge cases and error paths.

## What Humans Do Better

- **Architecture decisions**: Whether a module boundary is in the right place requires domain context AI may lack.
- **Intent validation**: Does this code do what the product actually needs? AI can verify correctness against a spec but not whether the spec is right.
- **Tradeoff evaluation**: Performance vs. readability, flexibility vs. simplicity — these are judgment calls.

## Anti-Patterns in AI-Assisted Review

**Rubber-stamping**: Accepting AI suggestions without understanding them. Every AI suggestion should be evaluated critically.

**Over-reliance on AI fixes**: AI may fix the symptom rather than the root cause. A type error fix that adds an `as any` cast is technically valid but architecturally wrong.

**Ignoring AI feedback**: Conversely, dismissing AI suggestions because "it's just AI" misses valuable catches. Treat AI review as a knowledgeable colleague's input.

## Effective Workflow

1. Run AI review on the diff before human review
2. Triage AI findings: fix clear bugs, evaluate suggestions, dismiss false positives
3. Human reviewer focuses on architecture, intent, and tradeoffs
4. AI verifies the fixes don't introduce regressions
