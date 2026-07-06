import type { PlaygroundData, WorkflowNode } from '../types';

interface PlaygroundProps {
  workflowNodes: WorkflowNode[];
  data: PlaygroundData;
  onDataChange: (data: PlaygroundData) => void;
  onRun: () => void;
  result: string;
}

export function Playground({ workflowNodes, data, onDataChange, onRun, result }: PlaygroundProps) {
  const agentNode = workflowNodes.find((node) => node.type === 'agent');

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, background: '#fff' }}>
        <h3 style={{ marginTop: 0 }}>Playground de Teste</h3>
        <label>Nome do cliente</label>
        <input
          value={data.customerName}
          onChange={(e) => onDataChange({ ...data, customerName: e.target.value })}
          style={{ display: 'block', width: '100%', marginBottom: 8 }}
        />
        <label>Itens abandonados</label>
        <input
          value={data.abandonedItems}
          onChange={(e) => onDataChange({ ...data, abandonedItems: e.target.value })}
          style={{ display: 'block', width: '100%', marginBottom: 8 }}
        />
        <label>Canal</label>
        <input
          value={data.channel}
          onChange={(e) => onDataChange({ ...data, channel: e.target.value })}
          style={{ display: 'block', width: '100%', marginBottom: 8 }}
        />
        <label>Contexto</label>
        <textarea
          value={data.context}
          onChange={(e) => onDataChange({ ...data, context: e.target.value })}
          rows={4}
          style={{ display: 'block', width: '100%', marginBottom: 12 }}
        />
        <button onClick={onRun}>Disparar fluxo de teste</button>
      </div>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, background: '#fff' }}>
        <h3 style={{ marginTop: 0 }}>Entrega Final</h3>
        <div style={{ border: '1px solid #d1d5db', borderRadius: 12, padding: 12, background: '#f9fafb', minHeight: 220 }}>
          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>{agentNode?.label ?? 'Agente'}</div>
          <div>{result || 'A mensagem final aparecerá aqui após o disparo.'}</div>
        </div>
      </div>
    </div>
  );
}
