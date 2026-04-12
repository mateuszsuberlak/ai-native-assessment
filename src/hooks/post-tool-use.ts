/**
 * PostToolUse Hook — Logging for all knowledge base MCP tool calls.
 *
 * Design decisions:
 * - Logs every tool call result to stderr (console.error) for observability
 * - Does not modify or block anything — purely observational
 * - Captures: tool name, input params, success/error status, timestamp
 * - Lightweight: no external API calls, no file I/O, just stderr logging
 *
 * Performance: O(1) per call — serializes params and status to a log line.
 * At 200+ document scale this remains constant since we log the call metadata,
 * not the full document content.
 */

interface ToolCallResult {
  toolName: string;
  arguments: Record<string, unknown>;
  result: {
    content: Array<{ type: string; text: string }>;
    isError?: boolean;
  };
}

export function postToolUse(input: ToolCallResult): void {
  const timestamp = new Date().toISOString();
  const status = input.result.isError ? 'ERROR' : 'OK';
  const contentLength = input.result.content?.length ?? 0;

  console.error(
    `[hook:post-tool-use] ${timestamp} | ${input.toolName} | ${status} | ` +
    `params=${JSON.stringify(input.arguments)} | contentItems=${contentLength}`
  );
}
