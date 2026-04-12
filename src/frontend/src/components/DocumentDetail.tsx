import type { Document } from '../types';

interface Props {
  document: Document | null;
  loading: boolean;
  error?: string;
}

export function DocumentDetail({ document, loading, error }: Props) {
  if (loading) return <div style={{ padding: 16, color: '#666' }}>Loading document...</div>;
  if (error) return <div style={{ padding: 16, color: '#cc0000' }}>Error: {error}</div>;
  if (!document) return null;

  return (
    <div style={{ padding: 16, border: '1px solid #ccc', marginBottom: 16 }}>
      <h2>{document.title}</h2>
      <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
        {document.tags.map((tag) => (
          <span
            key={tag}
            style={{ background: '#eee', padding: '2px 6px', marginRight: 4, borderRadius: 3 }}
          >
            {tag}
          </span>
        ))}
      </div>
      <p style={{ lineHeight: 1.6 }}>{document.content}</p>
    </div>
  );
}
