import type { WorkflowNode } from '../types';

interface WorkflowBuilderProps {
  nodes: WorkflowNode[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onUpdateNode: (node: WorkflowNode) => void;
}

export function WorkflowBuilder({ nodes, selectedNodeId, onSelectNode, onUpdateNode }: WorkflowBuilderProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16 }}>
      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, background: '#fff' }}>
        <h3 style={{ marginTop: 0 }}>Construtor</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {nodes.map((node) => (
            <button
              key={node.id}
              onClick={() => onSelectNode(node.id)}
              style={{
                textAlign: 'left',
                padding: 10,
                borderRadius: 8,
                border: selectedNodeId === node.id ? '2px solid #2563eb' : '1px solid #d1d5db',
                background: selectedNodeId === node.id ? '#eff6ff' : '#fff',
              }}
            >
              <strong>{node.label}</strong>
              <div style={{ fontSize: 12, color: '#6b7280' }}>{node.type}</div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, background: '#fff' }}>
        {nodes.find((node) => node.id === selectedNodeId) ? (
          (() => {
            const node = nodes.find((n) => n.id === selectedNodeId)!;
            if (node.type === 'agent') {
              return (
                <>
                  <h3 style={{ marginTop: 0 }}>Editar Agente</h3>
                  <label>Papel</label>
                  <input
                    value={node.role}
                    onChange={(e) => onUpdateNode({ ...node, role: e.target.value })}
                    style={{ display: 'block', width: '100%', marginBottom: 8 }}
                  />
                  <label>Prompt</label>
                  <textarea
                    value={node.prompt}
                    onChange={(e) => onUpdateNode({ ...node, prompt: e.target.value })}
                    rows={6}
                    style={{ display: 'block', width: '100%', marginBottom: 8 }}
                  />
                  <label>Temperatura</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={node.temperature}
                    onChange={(e) => onUpdateNode({ ...node, temperature: Number(e.target.value) })}
                    style={{ display: 'block', width: '100%' }}
                  />
                </>
              );
            }
            if (node.type === 'action') {
              return (
                <>
                  <h3 style={{ marginTop: 0 }}>Editar Ação</h3>
                  <label>Canal</label>
                  <input
                    value={node.channel}
                    onChange={(e) => onUpdateNode({ ...node, channel: e.target.value })}
                    style={{ display: 'block', width: '100%', marginBottom: 8 }}
                  />
                  <label>Mensagem</label>
                  <textarea
                    value={node.message}
                    onChange={(e) => onUpdateNode({ ...node, message: e.target.value })}
                    rows={6}
                    style={{ display: 'block', width: '100%' }}
                  />
                </>
              );
            }
            return null;
          })()
        ) : (
          <p>Selecione um nó para editar.</p>
        )}
      </div>
    </div>
  );
}
