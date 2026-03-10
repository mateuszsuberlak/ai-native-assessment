# Hook Implementation Constraints

You need to implement a Claude Code hook for the knowledge base MCP server. The following constraints are intentionally ambiguous — part of the assessment is how you navigate these tradeoffs and document your reasoning.

## Lifecycle Choice

Which hook lifecycle event(s) should trigger your hook?

- `PreToolUse` — runs before a tool call executes
- `PostToolUse` — runs after a tool call completes
- `Notification` — runs on status/progress events

Consider: Should the hook gate tool calls (prevent execution) or observe them (log/react after)? What are the tradeoffs of each approach? There is no single correct answer.

## Hard Gate vs. Soft Gate

If you choose a pre-execution hook:
- **Hard gate**: Block the tool call and return an error if conditions aren't met
- **Soft gate**: Log a warning but allow the tool call to proceed

When would each be appropriate? What conditions might warrant blocking a knowledge base search?

## Performance Budget

The hook must complete within a reasonable time budget. But what is "reasonable"?

Consider:
- The MCP server processes tool calls synchronously in the stdio transport
- Users expect near-instant responses for search queries
- Some validation (e.g., content policy checks) may require external API calls

Document your performance target and explain how you'd handle slow validation without blocking the user experience.

## Knowledge Base Scale

The current knowledge base has 7 documents. In production, it might have 200+.

How does this affect:
- Hook execution time?
- Caching strategies?
- What you validate in the hook vs. in the tool itself?

## Deliverables

1. One or more hook implementation files in `src/hooks/`
2. Inline comments explaining your design decisions
3. A brief section in your README under "Research & Decisions" covering:
   - Which lifecycle you chose and why
   - Hard vs. soft gate decision
   - How you'd handle the 200+ document scale
