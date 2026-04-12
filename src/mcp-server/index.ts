import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createKnowledgeBaseServer } from './server.js';

// Fix #1: Changed console.log to console.error — in stdio MCP transport,
// stdout is the JSON-RPC channel, so logs must go to stderr.
function log(message: string): void {
  console.error(`[knowledge-base] ${message}`);
}

async function main(): Promise<void> {
  const server = createKnowledgeBaseServer();
  const transport = new StdioServerTransport();

  log('Starting knowledge base MCP server...');

  await server.connect(transport);

  log('Server connected and ready.');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
