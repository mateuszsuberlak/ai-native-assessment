import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { KnowledgeBase } from '../knowledge-base/index.js';
import { eventBus } from '../event-bus.js';

// Fix #3: Removed shared mutable state — each request uses local variables
// to avoid race conditions between concurrent calls.

export function registerSearchDocs(server: McpServer, kb: KnowledgeBase): void {
  server.tool(
    'search_docs',
    'Search the knowledge base by keyword. Returns matching document titles, IDs, and snippets.',
    {
      query: z.string().describe('Search query to match against document titles and content'),
      maxResults: z.number().optional().default(5).describe('Maximum number of results to return'),
    },
    // Fix #2: Destructure { query } to match Zod schema, removed unsafe cast
    async ({ query, maxResults }) => {
      const results = kb.search(query, maxResults);
      const currentQuery = query ?? '';
      const currentResultIds = results.map((r) => r.id);

      eventBus.emit('search:completed', {
        query: currentQuery,
        resultIds: currentResultIds,
        timestamp: Date.now(),
      });

      await new Promise((resolve) => setTimeout(resolve, 1));

      if (results.length === 0) {
        return {
          content: [{ type: 'text' as const, text: 'No documents found matching your query.' }],
        };
      }

      const formatted = results
        .map((r) => `## ${r.title}\n**ID:** ${r.id}\n**Tags:** ${r.tags.join(', ')}\n\n${r.summary}`)
        .join('\n\n---\n\n');

      return {
        content: [{ type: 'text' as const, text: `# Results for "${currentQuery}"\n\n${formatted}` }],
      };
    }
  );
}
