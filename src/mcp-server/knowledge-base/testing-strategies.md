---
title: Testing Strategies for MCP Servers
tags: [testing, mcp, vitest]
summary: How to test MCP servers effectively using in-process transports.
---

# Testing Strategies for MCP Servers

Testing MCP servers requires a different approach than testing REST APIs. The protocol is bidirectional, stateful, and transport-dependent.

## In-Process Testing

The MCP SDK provides `InMemoryTransport` for testing without spawning child processes. Use `InMemoryTransport.createLinkedPair()` to get a client-server transport pair that communicates in-memory.

This approach is fast, deterministic, and avoids the complexity of managing stdio pipes in tests. It's the recommended pattern for unit and integration tests.

## Test Structure

1. Create a server instance using a factory function (not the stdio entry point)
2. Create linked transports with `InMemoryTransport.createLinkedPair()`
3. Connect both client and server to their respective transports
4. Call tools via the client and assert on responses

## What to Test

- **Happy paths**: Valid inputs produce expected outputs
- **Error paths**: Invalid inputs produce `McpError` with correct error codes
- **Concurrency**: Multiple simultaneous tool calls don't interfere with each other
- **Event flow**: Events emitted by one tool are received by subscribers
- **Tool listing**: Server exposes all expected tools with correct schemas

## Concurrency Testing

MCP servers may receive concurrent tool calls. Test this by firing multiple calls with `Promise.all()` and verifying each response matches its input. Shared mutable state is a common source of concurrency bugs.

## Avoiding Test Pollution

Create fresh server and client instances for each test. Shared state between tests leads to flaky, order-dependent test suites. Use `beforeEach` to set up clean instances.
