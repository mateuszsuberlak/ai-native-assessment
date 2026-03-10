import { describe, it, expect, beforeEach } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createKnowledgeBaseServer } from '../src/mcp-server/server.js';

async function createTestClient() {
  const server = createKnowledgeBaseServer();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  const client = new Client({ name: 'test-client', version: '1.0.0' });

  await Promise.all([
    client.connect(clientTransport),
    server.connect(serverTransport),
  ]);

  return client;
}

describe('Integration Tests', () => {
  let client: Client;

  beforeEach(async () => {
    client = await createTestClient();
  });

  it('server should list all 3 expected tools', async () => {
    const { tools } = await client.listTools();
    const toolNames = tools.map((t) => t.name).sort();

    expect(toolNames).toEqual(['get_summary', 'search_docs', 'suggest_related']);
  });

  it('full pipeline: search -> summary -> suggest', async () => {
    // Step 1: Search for documents
    const searchResult = await client.callTool({
      name: 'search_docs',
      arguments: { query: 'mcp', maxResults: 3 },
    });

    const searchContent = searchResult.content as Array<{ type: string; text: string }>;
    expect(searchContent.length).toBeGreaterThan(0);
    expect(searchContent[0].text).toContain('mcp');

    // Step 2: Get summary of a known document
    const summaryResult = await client.callTool({
      name: 'get_summary',
      arguments: { docId: 'mcp-protocol' },
    });

    const summaryContent = summaryResult.content as Array<{ type: string; text: string }>;
    expect(summaryContent.length).toBeGreaterThan(0);
    expect(summaryContent[0].text).toContain('MCP Protocol');

    // Step 3: Get related suggestions based on the search
    const suggestResult = await client.callTool({
      name: 'suggest_related',
      arguments: { limit: 3 },
    });

    const suggestContent = suggestResult.content as Array<{ type: string; text: string }>;
    expect(suggestContent.length).toBeGreaterThan(0);
  });
});
