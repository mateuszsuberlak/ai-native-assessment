---
title: MCP Server Deployment Patterns
tags: [deployment, infrastructure, mcp]
summary: Common patterns for deploying and running MCP servers in production.
---

# MCP Server Deployment Patterns

MCP servers can run as local processes, containerized services, or cloud functions. The deployment pattern depends on the transport, latency requirements, and security model.

## Local Stdio Servers

The simplest deployment: the AI client spawns the server as a child process and communicates via stdin/stdout. This is the default for Claude Code and similar tools.

Advantages: No network latency, no auth needed, simple process lifecycle.
Constraints: Server must not write anything to stdout except JSON-RPC messages. Use stderr for logging and diagnostics.

## Containerized Servers

For shared or remote MCP servers, Docker containers with HTTP/SSE transport provide isolation and scalability. Each server runs in its own container with defined resource limits.

Key considerations:
- Health check endpoints for orchestrator integration
- Graceful shutdown handling for in-flight requests
- Environment-based configuration (no hardcoded secrets)

## Serverless / Cloud Functions

Stateless MCP tools can run as cloud functions (AWS Lambda, Cloudflare Workers). Each invocation handles one tool call. This works for tools that don't need persistent state but adds cold-start latency.

## Security Considerations

- Never embed API keys in server code — use environment variables
- Validate all inputs even if the MCP SDK does schema validation (defense in depth)
- Rate-limit tool calls in production to prevent abuse
- Log tool invocations for audit trails

## Monitoring

Track tool call latency, error rates, and usage patterns. MCP servers should emit structured logs (JSON) that include the tool name, input hash, duration, and outcome. This data helps identify slow tools, common errors, and usage trends.
