import { useState, useCallback } from 'react';
import type { McpClient, McpToolCall, SearchResult, Document, DocMetadata } from '../types';

/**
 * useMcpTrace — wraps an McpClient and records every tool call
 * (name, params, status, duration) for display in the trace panel.
 *
 * Returns a traced client with the same McpClient interface
 * plus the trace log array and a clear function.
 */
export function useMcpTrace(client: McpClient) {
  const [trace, setTrace] = useState<McpToolCall[]>([]);

  const recordCall = useCallback(
    async <T>(toolName: string, args: Record<string, unknown>, fn: () => Promise<T>): Promise<T> => {
      const id = `${toolName}-${Date.now()}`;
      const entry: McpToolCall = {
        id,
        toolName,
        arguments: args,
        status: 'pending',
        timestamp: Date.now(),
      };

      setTrace((prev) => [...prev, entry]);

      const start = performance.now();
      try {
        const result = await fn();
        const duration = Math.round(performance.now() - start);
        setTrace((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: 'success' as const, duration } : t))
        );
        return result;
      } catch (err) {
        const duration = Math.round(performance.now() - start);
        const error = err instanceof Error ? err.message : String(err);
        setTrace((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: 'error' as const, duration, error } : t))
        );
        throw err;
      }
    },
    []
  );

  const tracedClient: McpClient = {
    searchDocs(query: string, maxResults?: number): Promise<SearchResult[]> {
      return recordCall('search_docs', { query, maxResults }, () =>
        client.searchDocs(query, maxResults)
      );
    },
    getSummary(docId: string): Promise<Document> {
      return recordCall('get_summary', { docId }, () => client.getSummary(docId));
    },
    suggestRelated(limit?: number): Promise<DocMetadata[]> {
      return recordCall('suggest_related', { limit }, () => client.suggestRelated(limit));
    },
  };

  const clearTrace = useCallback(() => setTrace([]), []);

  return { client: tracedClient, trace, clearTrace };
}
