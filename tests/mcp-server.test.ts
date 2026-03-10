import { describe, it, expect, beforeEach } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createKnowledgeBaseServer } from '../src/mcp-server/server.js';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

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

describe('MCP Server Bug Detection', () => {
  let client: Client;

  beforeEach(async () => {
    client = await createTestClient();
  });

  it('Bug #1: server source files should not use console.log (pollutes stdio transport)', () => {
    const serverDir = join(import.meta.dirname, '..', 'src', 'mcp-server');
    const files = collectTsFiles(serverDir);

    const violations: string[] = [];
    for (const file of files) {
      const content = readFileSync(file, 'utf-8');
      const lines = content.split('\n');
      lines.forEach((line, i) => {
        if (line.includes('console.log') && !line.trimStart().startsWith('//')) {
          violations.push(`${file}:${i + 1}: ${line.trim()}`);
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it('Bug #2: search_docs should return results when called with { query } parameter', async () => {
    const result = await client.callTool({
      name: 'search_docs',
      arguments: { query: 'testing' },
    });

    expect(result.isError).not.toBe(true);
    expect(result.content).toBeDefined();
    expect(Array.isArray(result.content)).toBe(true);
    expect((result.content as Array<{ type: string; text: string }>).length).toBeGreaterThan(0);

    const text = (result.content as Array<{ type: string; text: string }>)[0].text;
    expect(text).not.toBe('No documents found matching your query.');
  });

  it('Bug #3: concurrent search_docs calls should not leak results between requests', async () => {
    const queries = ['testing', 'mcp', 'error', 'deployment', 'prompt'];

    const results = await Promise.all(
      queries.map((query) =>
        client.callTool({
          name: 'search_docs',
          arguments: { query, maxResults: 10 },
        })
      )
    );

    // Each response should reference its own query in the header, not another call's query
    for (let i = 0; i < queries.length; i++) {
      const content = results[i].content as Array<{ type: string; text: string }>;
      expect(content.length).toBeGreaterThan(0);
      expect(content[0].text).toContain(`Results for "${queries[i]}"`);
    }
  });

  it('Bug #4: get_summary with nonexistent doc should return isError or throw', async () => {
    const result = await client.callTool({
      name: 'get_summary',
      arguments: { docId: 'nonexistent-document-id-12345' },
    });

    // A properly handled error should either set isError: true or have content
    // describing the error. Empty content array means the error was swallowed.
    const hasError = result.isError === true;
    const hasContent = Array.isArray(result.content) && (result.content as unknown[]).length > 0;

    expect(hasError || hasContent).toBe(true);
  });

  it('Bug #5: suggest_related should receive context from prior search_docs call', async () => {
    // First, perform a search to establish context
    await client.callTool({
      name: 'search_docs',
      arguments: { query: 'testing' },
    });

    // Then request related suggestions — should have context from the search
    const result = await client.callTool({
      name: 'suggest_related',
      arguments: { limit: 3 },
    });

    const content = result.content as Array<{ type: string; text: string }>;
    expect(content.length).toBeGreaterThan(0);

    const text = content[0].text;
    // If the event bus works, suggest_related should have search context
    // and NOT return the "no recent searches" message
    expect(text).not.toContain('No recent searches available');
  });
});

function collectTsFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(full));
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) {
      files.push(full);
    }
  }
  return files;
}
