import type { DocMetadata } from '../types';

interface Props {
  suggestions: DocMetadata[];
  onSelect: (docId: string) => void;
}

export function RelatedSuggestions({ suggestions, onSelect }: Props) {
  if (suggestions.length === 0) return null;

  return (
    <div style={{ marginTop: 16 }}>
      <h3>Related Documents</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {suggestions.map((s) => (
          <li
            key={s.id}
            onClick={() => onSelect(s.id)}
            style={{
              padding: 8,
              marginBottom: 4,
              border: '1px solid #ddd',
              cursor: 'pointer',
              background: '#fafafa',
            }}
          >
            <strong>{s.title}</strong>
            <span style={{ color: '#666', marginLeft: 8, fontSize: 13 }}>— {s.summary}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
