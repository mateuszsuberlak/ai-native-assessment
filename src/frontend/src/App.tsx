import { useState } from 'react';
import { mcpClient } from './mcp/client';
import { useMcpTrace } from './hooks/useMcpTrace';
import { SearchInput } from './components/SearchInput';
import { SearchResults } from './components/SearchResults';
import { DocumentDetail } from './components/DocumentDetail';
import { RelatedSuggestions } from './components/RelatedSuggestions';
import { McpTracePanel } from './components/McpTracePanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import type { SearchResult, Document, DocMetadata } from './types';

/**
 * Knowledge Base Explorer UI
 *
 * Communication approach: MockMcpClient for browser environment.
 * In production, swap for HttpProxyMcpClient or direct KnowledgeBase import.
 * The McpClient interface is identical across implementations —
 * components don't need to change when switching.
 */
export function App() {
  const { client, trace, clearTrace } = useMcpTrace(mcpClient);

  const [results, setResults] = useState<SearchResult[]>([]);
  const [related, setRelated] = useState<DocMetadata[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [selectedId, setSelectedId] = useState<string>();

  const [searchLoading, setSearchLoading] = useState(false);
  const [docLoading, setDocLoading] = useState(false);
  const [error, setError] = useState<string>();

  const handleSearch = async (query: string) => {
    setError(undefined);
    setSearchLoading(true);
    setSelectedDoc(null);
    setSelectedId(undefined);
    setRelated([]);

    try {
      const searchResults = await client.searchDocs(query);
      setResults(searchResults);

      if (searchResults.length === 0) {
        setError('No documents found matching your query.');
        return;
      }

      // Fetch related suggestions after search
      try {
        const suggestions = await client.suggestRelated();
        setRelated(suggestions);
      } catch {
        // Non-critical — don't block UI if suggest fails
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.');
      setResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSelectDoc = async (docId: string) => {
    setSelectedId(docId);
    setDocLoading(true);
    setError(undefined);

    try {
      const doc = await client.getSummary(docId);
      setSelectedDoc(doc);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load document.');
      setSelectedDoc(null);
    } finally {
      setDocLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
        <h1>Knowledge Base Explorer</h1>

        <SearchInput onSearch={handleSearch} loading={searchLoading} />

        {error && !searchLoading && (
          <div style={{ padding: 12, background: '#fff0f0', border: '1px solid #cc0000', color: '#cc0000', marginBottom: 16 }}>
            {error}
          </div>
        )}

        <SearchResults results={results} onSelect={handleSelectDoc} selectedId={selectedId} />

        <DocumentDetail document={selectedDoc} loading={docLoading} error={undefined} />

        <RelatedSuggestions suggestions={related} onSelect={handleSelectDoc} />

        <McpTracePanel trace={trace} onClear={clearTrace} />
      </div>
    </ErrorBoundary>
  );
}
