import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { KnowledgeBase } from '../knowledge-base/index.js';
import { eventBus } from '../event-bus.js';

interface SearchEvent {
  query: string;
  resultIds: string[];
  timestamp: number;
}

export function registerSuggestRelated(server: McpServer, kb: KnowledgeBase): void {
  let lastSearchContext: SearchEvent | null = null;

  // Bug #5: Subscribes to 'search_completed' (underscore) but the emitter
  // in search-docs.ts emits 'search:completed' (colon) — event never arrives
  eventBus.on<SearchEvent>('search_completed', (data) => {
    lastSearchContext = data;
  });

  server.tool(
    'suggest_related',
    'Suggest related documents based on the most recent search. Call search_docs first to establish context.',
    {
      limit: z
        .number()
        .optional()
        .default(3)
        .describe('Maximum number of suggestions to return'),
    },
    async ({ limit }) => {
      if (!lastSearchContext) {
        return {
          content: [
            {
              type: 'text' as const,
              text: 'No recent searches available. Please call search_docs first to establish context.',
            },
          ],
        };
      }

      const allDocs = kb.listDocuments();
      const related = allDocs
        .filter((doc) => !lastSearchContext!.resultIds.includes(doc.id))
        .slice(0, limit);

      if (related.length === 0) {
        return {
          content: [
            {
              type: 'text' as const,
              text: 'No additional related documents found beyond the search results.',
            },
          ],
        };
      }

      const formatted = related
        .map((r) => `- **${r.title}** (${r.id}): ${r.summary}`)
        .join('\n');

      return {
        content: [
          {
            type: 'text' as const,
            text: `## Related Documents\n\nBased on your search for "${lastSearchContext.query}":\n\n${formatted}`,
          },
        ],
      };
    }
  );
}
