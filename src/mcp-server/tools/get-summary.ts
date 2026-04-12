import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js';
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
          // Fix #4: Throw McpError so the AI client knows the document doesn't exist
          throw new McpError(ErrorCode.InvalidParams, `Document not found: ${docId}`);
        }

        return {
          content: [
            {
              type: 'text' as const,
              text: `# ${doc.title}\n\n**Tags:** ${doc.tags.join(', ')}\n\n${doc.content}`,
            },
          ],
        };
      } catch (error) {
        // Fix #4: Re-throw McpError, wrap unexpected errors as InternalError
        if (error instanceof McpError) throw error;
        throw new McpError(ErrorCode.InternalError, `Failed to retrieve document: ${docId}`);
      }
    }
  );
}
