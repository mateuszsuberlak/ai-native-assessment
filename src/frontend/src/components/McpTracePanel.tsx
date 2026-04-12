import type { McpToolCall } from '../types';

interface Props {
  trace: McpToolCall[];
  onClear: () => void;
}

const STATUS_COLORS: Record<McpToolCall['status'], string> = {
  pending: '#cc8800',
  success: '#008800',
  error: '#cc0000',
};

export function McpTracePanel({ trace, onClear }: Props) {
  if (trace.length === 0) return null;

  return (
    <div style={{ marginTop: 24, borderTop: '2px solid #333', paddingTop: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>MCP Trace Log ({trace.length} calls)</h3>
        <button onClick={onClear} style={{ padding: '4px 8px', fontSize: 12 }}>
          Clear
        </button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '1px solid #ccc' }}>
            <th style={{ padding: 4 }}>Tool</th>
            <th style={{ padding: 4 }}>Params</th>
            <th style={{ padding: 4 }}>Status</th>
            <th style={{ padding: 4 }}>Duration</th>
            <th style={{ padding: 4 }}>Time</th>
          </tr>
        </thead>
        <tbody>
          {trace.map((t) => (
            <tr key={t.id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: 4, fontFamily: 'monospace' }}>{t.toolName}</td>
              <td style={{ padding: 4, fontFamily: 'monospace', fontSize: 11, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {JSON.stringify(t.arguments)}
              </td>
              <td style={{ padding: 4, color: STATUS_COLORS[t.status], fontWeight: 'bold' }}>
                {t.status}
                {t.error && <span style={{ fontWeight: 'normal' }}> — {t.error}</span>}
              </td>
              <td style={{ padding: 4 }}>{t.duration !== undefined ? `${t.duration}ms` : '...'}</td>
              <td style={{ padding: 4, fontSize: 11 }}>
                {new Date(t.timestamp).toLocaleTimeString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
