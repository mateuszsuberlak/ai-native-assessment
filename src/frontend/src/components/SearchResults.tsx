import type { SearchResult } from '../types';

interface Props {
  results: SearchResult[];
  onSelect: (docId: string) => void;
  selectedId?: string;
}

export function SearchResults({ results, onSelect, selectedId }: Props) {
  if (results.length === 0) return null;

  return (
    <div>
      <h2>Search Results ({results.length})</h2>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {results.map((r) => (
          <li
            key={r.id}
            onClick={() => onSelect(r.id)}
            style={{
              padding: 12,
              marginBottom: 8,
              border: '1px solid #ccc',
              borderLeft: selectedId === r.id ? '4px solid #0066cc' : '1px solid #ccc',
              cursor: 'pointer',
              background: selectedId === r.id ? '#f0f7ff' : '#fff',
            }}
          >
            <strong>{r.title}</strong>
            <div style={{ fontSize: 12, color: '#666', margin: '4px 0' }}>
              {r.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    background: '#eee',
                    padding: '2px 6px',
                    marginRight: 4,
                    borderRadius: 3,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
            <p style={{ margin: '4px 0 0', color: '#333' }}>{r.summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
