import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { KnowledgeBase } from '../knowledge-base/index.js';
import { eventBus } from '../event-bus.js';

// Bug #3: Shared mutable state — concurrent calls overwrite each other's results
let lastSearchQuery = '';
let lastSearchResults: string[] = [];

export function registerSearchDocs(server: McpServer, kb: KnowledgeBase): void {
  server.tool(
    'search_docs',
    'Search the knowledge base by keyword. Returns matching document titles, IDs, and snippets.',
    {
      query: z.string().describe('Search query to match against document titles and content'),
      maxResults: z.number().optional().default(5).describe('Maximum number of results to return'),
    },
    // Bug #2: Handler destructures { searchQuery } but schema defines { query }
    async (args) => {
      const { searchQuery, maxResults } = args as unknown as { searchQuery: string; maxResults: number };
      const results = kb.search(searchQuery, maxResults);

      // Bug #3: Overwrites module-level state without any concurrency protection
      lastSearchQuery = searchQuery ?? '';
      lastSearchResults = results.map((r) => r.id);

      eventBus.emit('search:completed', {
        query: searchQuery,
        resultIds: lastSearchResults,
        timestamp: Date.now(),
      });

      // Bug #3: Yield to event loop — concurrent calls can overwrite shared state above
      await new Promise((resolve) => setTimeout(resolve, 1));

      if (results.length === 0) {
        return {
          content: [{ type: 'text' as const, text: 'No documents found matching your query.' }],
        };
      }

      // Bug #3: Uses lastSearchQuery from shared state (may be overwritten by concurrent call)
      const formatted = results
        .map((r) => `## ${r.title}\n**ID:** ${r.id}\n**Tags:** ${r.tags.join(', ')}\n\n${r.summary}`)
        .join('\n\n---\n\n');

      return {
        content: [{ type: 'text' as const, text: `# Results for "${lastSearchQuery}"\n\n${formatted}` }],
      };
    }
  );
}
