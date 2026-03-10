import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { KnowledgeBase } from './knowledge-base/index.js';
import { registerSearchDocs } from './tools/search-docs.js';
import { registerGetSummary } from './tools/get-summary.js';
import { registerSuggestRelated } from './tools/suggest-related.js';

export function createKnowledgeBaseServer(kbDir?: string): McpServer {
  const server = new McpServer({
    name: 'knowledge-base',
    version: '1.0.0',
  });

  const kb = new KnowledgeBase(kbDir);

  registerSearchDocs(server, kb);
  registerGetSummary(server, kb);
  registerSuggestRelated(server, kb);

  return server;
}
