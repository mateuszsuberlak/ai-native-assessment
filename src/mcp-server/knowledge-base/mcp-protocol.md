---
title: MCP Protocol Overview
tags: [mcp, protocol, architecture]
summary: Core concepts of the Model Context Protocol for AI tool integration.
---

# MCP Protocol Overview

The Model Context Protocol (MCP) defines a standard interface for AI models to interact with external tools and data sources. It uses JSON-RPC 2.0 over stdio or HTTP transports.

## Core Concepts

**Server**: Exposes tools, resources, and prompts to AI clients. Each server is a standalone process that communicates via a transport layer.

**Tools**: Functions that the AI can invoke. Each tool has a name, description, and a JSON Schema defining its input parameters. Tools return structured content (text, images, or embedded resources).

**Resources**: Read-only data sources the AI can access. Unlike tools, resources are not invoked — they are read by URI.

**Transports**: MCP supports stdio (for local processes) and SSE/HTTP (for remote servers). The stdio transport sends JSON-RPC messages over stdin/stdout, which means server code must never write non-protocol data to stdout.

## Tool Registration

Tools are registered with a name, description, and Zod schema for input validation. The MCP SDK validates inputs automatically before calling the handler. Handler functions receive the validated input and must return a `CallToolResult` with a `content` array.

## Error Handling

Tools should throw `McpError` with appropriate error codes (`InvalidParams`, `InternalError`, `MethodNotFound`) rather than returning empty results on failure. This allows the AI client to understand what went wrong and retry or adjust its approach.

## Best Practices

- Keep tool names snake_case and descriptive
- Validate inputs strictly with Zod schemas
- Return meaningful error messages in McpError
- Never pollute stdout in stdio transport mode
- Use structured content types for rich responses
