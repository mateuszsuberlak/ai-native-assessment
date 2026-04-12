/**
 * PreToolUse Hook — Input validation for knowledge base MCP tools.
 *
 * Design decisions:
 * - Soft gate by default (log warning, allow execution)
 * - Hard gate only where continuing is pointless or dangerous:
 *     - Empty required params → hard block (tool would return nothing anyway)
 *     - Path traversal (../) → hard block (security risk)
 * - Short query (1-3 chars) → soft warn (might still return results)
 * - All logs go to stderr (console.error) to avoid polluting stdio JSON-RPC channel
 *
 * Performance: All checks are synchronous string operations — O(1), no external API calls.
 * At 200+ document scale this hook adds negligible overhead since it validates
 * input params only, not document content.
 */

interface ToolCallInput {
  toolName: string;
  arguments: Record<string, unknown>;
}

interface HookResult {
  action: 'allow' | 'block';
  message?: string;
}

function validateSearchDocs(args: Record<string, unknown>): HookResult {
  const query = args.query as string | undefined;

  // Hard gate: empty query — no point searching with nothing
  if (!query || query.trim().length === 0) {
    console.error(`[hook:pre-tool-use] BLOCK search_docs — empty query`);
    return { action: 'block', message: 'Query cannot be empty.' };
  }

  // Hard gate: path traversal attempt — security risk
  if (query.includes('../')) {
    console.error(`[hook:pre-tool-use] BLOCK search_docs — path traversal detected in query: "${query}"`);
    return { action: 'block', message: 'Query contains invalid path traversal characters.' };
  }

  // Soft gate: very short query — warn but allow
  if (query.trim().length <= 3) {
    console.error(`[hook:pre-tool-use] WARN search_docs — short query (${query.trim().length} chars): "${query}"`);
  }

  return { action: 'allow' };
}

function validateGetSummary(args: Record<string, unknown>): HookResult {
  const docId = args.docId as string | undefined;

  // Hard gate: empty docId — tool would fail anyway
  if (!docId || docId.trim().length === 0) {
    console.error(`[hook:pre-tool-use] BLOCK get_summary — empty docId`);
    return { action: 'block', message: 'Document ID cannot be empty.' };
  }

  // Hard gate: path traversal attempt — security risk
  if (docId.includes('../')) {
    console.error(`[hook:pre-tool-use] BLOCK get_summary — path traversal detected in docId: "${docId}"`);
    return { action: 'block', message: 'Document ID contains invalid path traversal characters.' };
  }

  return { action: 'allow' };
}

function validateSuggestRelated(args: Record<string, unknown>): HookResult {
  const limit = args.limit as number | undefined;

  // Hard gate: limit <= 0 — no results would be returned
  if (limit !== undefined && limit <= 0) {
    console.error(`[hook:pre-tool-use] BLOCK suggest_related — limit is ${limit}, must be > 0`);
    return { action: 'block', message: 'Limit must be greater than 0.' };
  }

  return { action: 'allow' };
}

const validators: Record<string, (args: Record<string, unknown>) => HookResult> = {
  search_docs: validateSearchDocs,
  get_summary: validateGetSummary,
  suggest_related: validateSuggestRelated,
};

export function preToolUse(input: ToolCallInput): HookResult {
  const validator = validators[input.toolName];

  if (!validator) {
    // Unknown tool — allow by default (soft gate philosophy)
    console.error(`[hook:pre-tool-use] WARN — unknown tool: "${input.toolName}", allowing`);
    return { action: 'allow' };
  }

  return validator(input.arguments);
}
