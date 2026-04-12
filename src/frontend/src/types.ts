/** Shared TypeScript interfaces for the Knowledge Base Explorer UI. */

export interface DocMetadata {
  id: string;
  title: string;
  tags: string[];
  summary: string;
}

export interface Document extends DocMetadata {
  content: string;
}

export interface SearchResult {
  title: string;
  id: string;
  tags: string[];
  summary: string;
}

export interface McpToolCall {
  id: string;
  toolName: string;
  arguments: Record<string, unknown>;
  status: 'pending' | 'success' | 'error';
  timestamp: number;
  duration?: number;
  error?: string;
}

/** MCP client interface — identical for mock and real implementations. */
export interface McpClient {
  searchDocs(query: string, maxResults?: number): Promise<SearchResult[]>;
  getSummary(docId: string): Promise<Document>;
  suggestRelated(limit?: number): Promise<DocMetadata[]>;
}
