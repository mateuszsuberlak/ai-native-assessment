import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { KnowledgeBase } from '../knowledge-base/index.js';

export function registerGetSummary(server: McpServer, kb: KnowledgeBase): void {
  server.tool(
    'get_summary',
    'Get the full summary and content of a specific document by ID. Use search_docs first to find document IDs.',
    {
      docId: z.string().describe('Document ID (filename without extension) to retrieve'),
    },
    async ({ docId }) => {
      try {
        const doc = kb.getDocument(docId);
        if (!doc) {
          // Bug #4: Should throw McpError(ErrorCode.InvalidParams, ...) but instead
          // swallows the error and returns empty content — AI sees success with no data
          return {
            content: [],
          };
        }

        return {
          content: [
            {
              type: 'text' as const,
              text: `# ${doc.title}\n\n**Tags:** ${doc.tags.join(', ')}\n\n${doc.content}`,
            },
          ],
        };
      } catch {
        // Bug #4 continued: Catch-all also swallows errors into empty content
        return {
          content: [],
        };
      }
    }
  );
}
