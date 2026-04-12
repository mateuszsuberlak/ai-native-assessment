import { useState } from 'react';

interface Props {
  onSearch: (query: string) => void;
  loading: boolean;
}

export function SearchInput({ onSearch, loading }: Props) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search knowledge base..."
        disabled={loading}
        style={{ flex: 1, padding: 8, fontSize: 16 }}
      />
      <button type="submit" disabled={loading || !query.trim()} style={{ padding: '8px 16px' }}>
        {loading ? 'Searching...' : 'Search'}
      </button>
    </form>
  );
}
