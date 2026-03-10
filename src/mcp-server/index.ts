import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createKnowledgeBaseServer } from './server.js';

// Bug #1: This log() helper uses console.log, which writes to stdout.
// In stdio MCP transport, stdout is the JSON-RPC channel — any non-protocol
// output corrupts the message stream.
function log(message: string): void {
  console.log(`[knowledge-base] ${message}`);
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
