import type { ExecutionRecord } from '../types';

interface ExecutionHistoryProps {
  records: ExecutionRecord[];
}

export function ExecutionHistory({ records }: ExecutionHistoryProps) {
  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, background: '#fff' }}>
      <h3 style={{ marginTop: 0 }}>Histórico de Execução</h3>
      {records.length === 0 ? (
        <p>Nenhuma execução ainda.</p>
      ) : (
        <ul>
          {records.map((record) => (
            <li key={record.id} style={{ marginBottom: 8 }}>
              <strong>{record.workflowTitle}</strong> — {record.status} — {record.durationMs}ms
              <div style={{ fontSize: 12, color: '#6b7280' }}>{record.output}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
