---
title: Tool Design Patterns
tags: [tools, design, patterns]
summary: Best practices for designing effective MCP tools.
---

# Tool Design Patterns

Well-designed tools make AI agents more capable and reliable. Poor tool design leads to hallucinated parameters, misused tools, and frustrated users.

## Naming Conventions

Use snake_case for tool names. Choose verbs that clearly indicate the action: `search_docs`, `get_summary`, `create_ticket`. Avoid generic names like `do_thing` or `process`.

## Input Schema Design

Define inputs with Zod schemas that are strict but reasonable. Use `.optional()` with `.default()` for parameters that have sensible defaults. Add `.describe()` to every field so the AI understands what each parameter does.

Bad: `{ q: z.string() }` — what is "q"?
Good: `{ query: z.string().describe("Search query to match against document titles and content") }`

## Output Structure

Always return a `content` array with typed entries. For text results, use `{ type: "text", text: "..." }`. Structure your text output so it's easy for both humans and AI to parse — use headings, lists, or JSON.

## Idempotency and Side Effects

Tools that only read data should be safe to call multiple times. Tools that modify state should document their side effects clearly. Consider adding a `dryRun` parameter for destructive operations.

## Composability

Design tools that work well together. A `search_docs` tool that returns document IDs enables a `get_summary` tool that accepts a document ID. This chain-of-tools pattern is fundamental to effective AI workflows.

## Error Semantics

Throw `McpError` with the right error code. `InvalidParams` for bad input, `InternalError` for server failures. Never swallow errors into empty responses — the AI cannot learn from silence.
