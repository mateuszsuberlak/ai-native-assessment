/**
 * MCP Client — mock implementation for browser environment.
 *
 * In production, replace MockMcpClient with one of:
 * - HttpProxyMcpClient: calls a thin HTTP proxy that forwards to MCP stdio server
 * - DirectMcpClient: imports KnowledgeBase directly (for SSR / Node environments)
 *
 * The McpClient interface is shared so components don't need to change
 * when switching implementations.
 *
 * Note: Real MCP tools return markdown strings in { content: [{ type: 'text', text }] }.
 * This mock returns structured objects directly for convenience.
 * In production, the HTTP proxy layer would parse the markdown from MCP responses
 * and transform it into these typed objects before returning to the frontend.
 */

import type { McpClient, SearchResult, Document, DocMetadata } from '../types';

const MOCK_DOCUMENTS: Document[] = [
  {
    id: 'ai-code-review',
    title: 'AI-Assisted Code Review',
    tags: ['review', 'ai', 'quality'],
    summary: 'Using AI tools effectively in code review workflows.',
    content:
      'AI code review tools can catch bugs, suggest improvements, and enforce consistency. ' +
      'But they work best when humans remain in the loop for architectural and design decisions. ' +
      'Use AI reviews for catching patterns, enforcing style, and identifying common bugs. ' +
      'Reserve human reviews for architecture, security, and business logic validation.',
  },
  {
    id: 'deployment-patterns',
    title: 'MCP Server Deployment Patterns',
    tags: ['deployment', 'infrastructure', 'mcp'],
    summary: 'Common patterns for deploying and running MCP servers in production.',
    content:
      'MCP servers can run as local processes, containerized services, or cloud functions. ' +
      'The deployment pattern depends on the transport, latency requirements, and security model. ' +
      'Local stdio servers are simplest but limited to single-machine use. ' +
      'HTTP-based transports enable remote deployment and horizontal scaling.',
  },
  {
    id: 'error-handling',
    title: 'Error Handling in MCP Servers',
    tags: ['errors', 'mcp', 'reliability'],
    summary: 'Strategies for robust error handling in MCP tool implementations.',
    content:
      'Error handling in MCP servers differs from traditional web APIs. ' +
      'The consumer is an AI model, not a human or frontend application. ' +
      'Clear, structured errors help the AI self-correct. ' +
      'Use McpError with appropriate ErrorCode values instead of generic throws.',
  },
  {
    id: 'mcp-protocol',
    title: 'MCP Protocol Overview',
    tags: ['mcp', 'protocol', 'architecture'],
    summary: 'Core concepts of the Model Context Protocol for AI tool integration.',
    content:
      'The Model Context Protocol (MCP) defines a standard interface for AI models to interact ' +
      'with external tools and data sources. It uses JSON-RPC 2.0 over stdio or HTTP transports. ' +
      'Tools are registered with schemas that describe their parameters, and the AI model ' +
      'uses these descriptions to decide when and how to call each tool.',
  },
  {
    id: 'prompt-engineering',
    title: 'Prompt Engineering for Tool Use',
    tags: ['prompts', 'ai', 'tools'],
    summary: 'Techniques for writing effective tool descriptions and prompts.',
    content:
      'When building MCP tools, the descriptions you write are prompts. ' +
      'The AI model uses tool names, descriptions, and parameter descriptions to decide ' +
      'when and how to call your tools. Be specific and unambiguous in descriptions. ' +
      'Include examples of valid parameter values in the description field.',
  },
  {
    id: 'testing-strategies',
    title: 'Testing Strategies for MCP Servers',
    tags: ['testing', 'mcp', 'vitest'],
    summary: 'How to test MCP servers effectively using in-process transports.',
    content:
      'Testing MCP servers requires a different approach than testing REST APIs. ' +
      'The protocol is bidirectional, stateful, and transport-dependent. ' +
      'Use InMemoryTransport for unit tests to avoid stdio complexity. ' +
      'Test each tool handler independently, then add integration tests for the full pipeline.',
  },
  {
    id: 'tool-design',
    title: 'Tool Design Patterns',
    tags: ['tools', 'design', 'patterns'],
    summary: 'Best practices for designing effective MCP tools.',
    content:
      'Well-designed tools make AI agents more capable and reliable. ' +
      'Poor tool design leads to hallucinated parameters, misused tools, and frustrated users. ' +
      'Keep tool interfaces narrow and focused — one tool per action. ' +
      'Use descriptive parameter names and provide defaults where sensible.',
  },
];

/** Simulates network delay for realistic async behavior. */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let lastSearchResultIds: string[] = [];

/**
 * Mock MCP client for browser environment.
 * Interface is identical to a real MCP proxy client — swap implementation
 * without changing components.
 *
 * In production: replace with HttpProxyMcpClient or direct KnowledgeBase import.
 */
export class MockMcpClient implements McpClient {
  async searchDocs(query: string, maxResults = 5): Promise<SearchResult[]> {
    await delay(150);

    if (!query || query.trim().length === 0) {
      throw new Error('Query cannot be empty.');
    }

    const q = query.toLowerCase();
    const results = MOCK_DOCUMENTS.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q) ||
        doc.tags.some((t) => t.toLowerCase().includes(q))
    ).slice(0, maxResults);

    lastSearchResultIds = results.map((r) => r.id);

    return results.map(({ id, title, tags, summary }) => ({ id, title, tags, summary }));
  }

  async getSummary(docId: string): Promise<Document> {
    await delay(100);

    if (!docId || docId.trim().length === 0) {
      throw new Error('Document ID cannot be empty.');
    }

    const doc = MOCK_DOCUMENTS.find((d) => d.id === docId);
    if (!doc) {
      throw new Error(`Document not found: ${docId}`);
    }

    return doc;
  }

  async suggestRelated(limit = 3): Promise<DocMetadata[]> {
    await delay(100);

    if (lastSearchResultIds.length === 0) {
      throw new Error('No recent searches available. Please call searchDocs first.');
    }

    return MOCK_DOCUMENTS.filter((doc) => !lastSearchResultIds.includes(doc.id))
      .slice(0, limit)
      .map(({ id, title, tags, summary }) => ({ id, title, tags, summary }));
  }
}

/** Default client instance — swap this for production. */
export const mcpClient: McpClient = new MockMcpClient();
