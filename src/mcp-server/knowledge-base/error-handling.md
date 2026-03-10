---
title: Error Handling in MCP Servers
tags: [errors, mcp, reliability]
summary: Strategies for robust error handling in MCP tool implementations.
---

# Error Handling in MCP Servers

Error handling in MCP servers differs from traditional web APIs. The consumer is an AI model, not a human or frontend application. Clear, structured errors help the AI self-correct.

## The McpError Class

The MCP SDK provides `McpError` with standardized error codes. Always prefer `McpError` over generic `Error` throws:

- `ErrorCode.InvalidParams` — client sent invalid or missing parameters
- `ErrorCode.InternalError` — server-side failure (DB down, file not found, etc.)
- `ErrorCode.MethodNotFound` — requested tool or method doesn't exist

## Anti-Patterns

**Swallowed errors**: Catching exceptions and returning empty results is the worst pattern. The AI sees an apparently successful call with no data and cannot distinguish "no results found" from "something broke."

**Generic messages**: Returning "An error occurred" gives the AI nothing to work with. Include the actual error context: which parameter was invalid, which resource was missing.

**Logging instead of throwing**: In stdio transport, logging to console.log pollutes the JSON-RPC channel. Use console.error for diagnostics, and throw McpError for the AI client.

## Recommended Pattern

```typescript
try {
  const doc = kb.getDocument(docId);
  if (!doc) {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Document not found: ${docId}`
    );
  }
  return { content: [{ type: "text", text: doc.summary }] };
} catch (error) {
  if (error instanceof McpError) throw error;
  throw new McpError(
    ErrorCode.InternalError,
    `Failed to retrieve document: ${error}`
  );
}
```

## Testing Errors

Always test that your tools return proper errors for invalid inputs. A test that calls a tool with a nonexistent ID should verify `isError: true` in the response, not just check that the call doesn't crash.
