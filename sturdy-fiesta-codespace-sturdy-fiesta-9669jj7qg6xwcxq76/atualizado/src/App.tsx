import { useEffect, useState, type CSSProperties } from 'react';
import { AIConfigPanel } from './components/AIConfigPanel';
import { ExecutionHistory } from './components/ExecutionHistory';
import { WorkflowBuilder } from './components/WorkflowBuilder';
import { buildApprovalSummary, parseIncomingMessage, type BusinessSetup, type ConnectionMethod } from './flowUtils';
import { initialWorkflow } from './initialData';
import type { AIConfig, ExecutionRecord, WorkflowNode } from './types';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

type TestStep = {
  id: number;
  label: string;
  status: 'pending' | 'running' | 'done';
  detail: string;
};

type FlowStage = 'setup' | 'explained' | 'tested' | 'approved';

const STORAGE_KEY = 'commerceflow-chat-v4';
const BACKEND_BASE_URL = 'http://localhost:8000';

type ExampleFlowSummary = {
  id: string;
  name: string;
  description: string;
  version: string;
};

const initialSetup: BusinessSetup = {
  businessName: '',
  businessType: '',
  contactName: '',
  address: '',
  social: '',
  entryChannel: '',
  entryIdentifier: '',
  destination: '',
  connectionMethod: 'whatsapp-web',
  agentModel: '',
  apiKey: '',
  channels: ['WhatsApp'],
};

function buildInitialAiConfig(setup: BusinessSetup, saved?: AIConfig): AIConfig {
  if (saved) {
    return { ...saved, model: setup.agentModel || saved.model, apiKey: setup.apiKey || saved.apiKey };
  }
  return {
    ...initialWorkflow.aiConfig,
    model: setup.agentModel || initialWorkflow.aiConfig.model,
    apiKey: setup.apiKey || initialWorkflow.aiConfig.apiKey,
  };
}

function loadState() {
  if (typeof window === 'undefined') return { messages: [] as ChatMessage[], setup: initialSetup, flowStage: 'setup' as FlowStage, testSteps: [] as TestStep[], testInput: '', changeRequest: '', finalApproved: false, workflowNodes: initialWorkflow.nodes, selectedNodeId: null as string | null, aiConfig: buildInitialAiConfig(initialSetup), executionRecords: [] as ExecutionRecord[] };
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return { messages: [] as ChatMessage[], setup: initialSetup, flowStage: 'setup' as FlowStage, testSteps: [] as TestStep[], testInput: '', changeRequest: '', finalApproved: false, workflowNodes: initialWorkflow.nodes, selectedNodeId: null as string | null, aiConfig: buildInitialAiConfig(initialSetup), executionRecords: [] as ExecutionRecord[] };
  try {
    const parsed = JSON.parse(raw);
    return { ...parsed, aiConfig: buildInitialAiConfig(parsed.setup ?? initialSetup, parsed.aiConfig), executionRecords: parsed.executionRecords ?? [] };
  } catch {
    return { messages: [] as ChatMessage[], setup: initialSetup, flowStage: 'setup' as FlowStage, testSteps: [] as TestStep[], testInput: '', changeRequest: '', finalApproved: false, workflowNodes: initialWorkflow.nodes, selectedNodeId: null as string | null, aiConfig: buildInitialAiConfig(initialSetup), executionRecords: [] as ExecutionRecord[] };
  }
}

function App() {
  const state = loadState();
  const [messages, setMessages] = useState<ChatMessage[]>(state.messages);
  const [setup, setSetup] = useState<BusinessSetup>(state.setup);
  const [flowStage, setFlowStage] = useState<FlowStage>(state.flowStage);
  const [testSteps, setTestSteps] = useState<TestStep[]>(state.testSteps);
  const [testInput, setTestInput] = useState(state.testInput);
  const [changeRequest, setChangeRequest] = useState(state.changeRequest);
  const [finalApproved, setFinalApproved] = useState(state.finalApproved);
  const [isTesting, setIsTesting] = useState(false);
  const [workflowNodes, setWorkflowNodes] = useState<WorkflowNode[]>(state.workflowNodes ?? initialWorkflow.nodes);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(state.selectedNodeId ?? null);
  const [aiConfig, setAiConfig] = useState<AIConfig>(state.aiConfig);
  const [executionRecords, setExecutionRecords] = useState<ExecutionRecord[]>(state.executionRecords ?? []);
  const [exampleFlows, setExampleFlows] = useState<ExampleFlowSummary[]>([]);
  const [selectedExampleFlowId, setSelectedExampleFlowId] = useState<string | undefined>(undefined);
  const [backendFlowResult, setBackendFlowResult] = useState<string | null>(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, setup, flowStage, testSteps, testInput, changeRequest, finalApproved, workflowNodes, selectedNodeId, aiConfig, executionRecords }));
  }, [messages, setup, flowStage, testSteps, testInput, changeRequest, finalApproved, workflowNodes, selectedNodeId, aiConfig, executionRecords]);

  useEffect(() => {
    async function loadExampleFlows() {
      try {
        const response = await fetch(`${BACKEND_BASE_URL}/flow/examples`);
        const data = await response.json();
        setExampleFlows(data);
        if (Array.isArray(data) && data.length > 0) {
          setSelectedExampleFlowId(data[0].id);
        }
      } catch (error) {
        console.error('Erro ao carregar fluxos de exemplo:', error);
      }
    }
    loadExampleFlows();
  }, []);

  useEffect(() => {
    setAiConfig((prev) => (
      prev.model === setup.agentModel && prev.apiKey === setup.apiKey
        ? prev
        : { ...prev, model: setup.agentModel, apiKey: setup.apiKey }
    ));
  }, [setup.agentModel, setup.apiKey]);

  const addMessage = (role: ChatMessage['role'], content: string) => {
    setMessages((prev) => [...prev, { role, content }]);
  };

  const updateSetup = <K extends keyof BusinessSetup>(key: K, value: BusinessSetup[K]) => {
    setSetup((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpdateNode = (node: WorkflowNode) => {
    setWorkflowNodes((prev) => prev.map((item) => (item.id === node.id ? node : item)));
  };

  const handleAIConfigChange = (config: AIConfig) => {
    setAiConfig(config);
    setSetup((prev) => ({ ...prev, agentModel: config.model, apiKey: config.apiKey }));
  };

  const addExecutionRecord = (workflowTitle: string, output: string, startedAt: number) => {
    const durationMs = Date.now() - startedAt;
    setExecutionRecords((prev) => [
      ...prev,
      {
        id: `exec-${startedAt}-${prev.length}`,
        workflowTitle,
        startedAt: new Date(startedAt).toISOString(),
        durationMs,
        status: 'success',
        output,
      },
    ]);
  };

  const buildAutomationFlow = () => {
    const triggerNode = workflowNodes.find((node) => node.type === 'trigger');
    const agentNode = workflowNodes.find((node) => node.type === 'agent');
    const actionNode = workflowNodes.find((node) => node.type === 'action');

    return {
      id: `custom-flow-${Date.now()}`,
      name: `Fluxo personalizado ${setup.businessName || ''}`,
      description: 'Fluxo gerado pelo construtor do frontend.',
      version: '1.0.0',
      variables: [
        { key: 'businessName', label: 'Nome do negócio', type: 'string', default: setup.businessName },
        { key: 'destination', label: 'Destino', type: 'string', default: setup.destination },
      ],
      blocks: [
        {
          id: 'block-trigger',
          kind: 'trigger.message',
          label: triggerNode?.label || 'Entrada',
          enabled: true,
          config: {
            channel: setup.entryChannel || 'whatsapp',
            identifier: setup.entryIdentifier || '',
          },
          position: { x: 0, y: 0 },
        },
        {
          id: 'block-agent',
          kind: 'ai.agent',
          label: agentNode?.label || 'Agente IA',
          enabled: true,
          config: {
            role: agentNode?.role || 'Atendente',
            prompt: agentNode?.prompt || 'Processar mensagem e gerar resposta.',
            model: aiConfig.model,
            temperature: aiConfig.temperature,
            provider: aiConfig.provider,
            apiKey: aiConfig.apiKey,
            useRealAI: aiConfig.useRealAI,
          },
          position: { x: 320, y: 0 },
        },
        {
          id: 'block-send',
          kind: 'communication.send_message',
          label: actionNode?.label || 'Ação',
          enabled: true,
          config: {
            channel: actionNode?.channel || setup.entryChannel || 'whatsapp',
            destination: setup.destination || 'destino',
            message: actionNode?.message || 'Mensagem pronta para envio.',
          },
          position: { x: 640, y: 0 },
        },
        {
          id: 'block-end',
          kind: 'flow.end',
          label: 'Encerrar',
          enabled: true,
          config: { status: 'success', message: 'Fluxo concluído.' },
          position: { x: 960, y: 0 },
        },
      ],
      connections: [
        { id: 'conn-1', fromBlockId: 'block-trigger', fromPortId: 'message', toBlockId: 'block-agent', toPortId: 'context' },
        { id: 'conn-2', fromBlockId: 'block-agent', fromPortId: 'response', toBlockId: 'block-send', toPortId: 'payload' },
        { id: 'conn-3', fromBlockId: 'block-send', fromPortId: 'delivery', toBlockId: 'block-end', toPortId: 'result' },
      ],
      metadata: { source: 'frontend-builder' },
    };
  };

  const explainFlow = () => {
    const startedAt = Date.now();
    const summary = buildApprovalSummary(setup);
    setMessages([
      { role: 'assistant', content: 'Vou explicar o fluxo exatamente como ele vai funcionar antes de qualquer execução.' },
      { role: 'assistant', content: summary.join('\n') },
      { role: 'assistant', content: 'O processo vai ser: você preenche os dados, eu explico o fluxo, você testa com uma mensagem real e, só depois, aprova.' },
    ]);
    setFlowStage('explained');
    setTestSteps([]);
    setFinalApproved(false);
    addExecutionRecord('Explicar fluxo', summary.join(' | '), startedAt);
  };

  const runRealTest = async () => {
    if (!testInput.trim()) return;
    const startedAt = Date.now();
    const parsed = aiConfig.useRealAI ? { intent: 'outro', summary: 'Teste com IA real em andamento.', items: [], response: 'Usando IA real para processar a mensagem.' } : parseIncomingMessage(testInput);
    setIsTesting(true);
    setBackendFlowResult(null);

    setTestSteps([
      { id: 1, label: 'Conectar entrada', status: 'running', detail: `Preparando ${setup.entryChannel || 'o canal'}.` },
      { id: 2, label: 'Receber mensagem', status: 'pending', detail: 'Aguardando a mensagem externa.' },
      { id: 3, label: 'Processar pedido', status: 'pending', detail: 'Organizando os dados do pedido.' },
      { id: 4, label: 'Encaminhar para destino', status: 'pending', detail: `Destino: ${setup.destination || 'não informado'}` },
    ]);

    try {
      const flowId = selectedExampleFlowId ?? exampleFlows[0]?.id;
      const useExampleFlow = Boolean(flowId);
      const requestBody = useExampleFlow
        ? {
            exampleFlowId: flowId,
            variables: {
              businessName: setup.businessName,
              destination: setup.destination,
              entryChannel: setup.entryChannel,
            },
            aiConfig: {
              provider: aiConfig.provider,
              model: aiConfig.model,
              apiKey: aiConfig.apiKey,
              temperature: aiConfig.temperature,
              useRealAI: aiConfig.useRealAI,
            },
          }
        : {
            flow: buildAutomationFlow(),
            variables: {
              businessName: setup.businessName,
              destination: setup.destination,
              entryChannel: setup.entryChannel,
            },
          };

      const response = await fetch(`${BACKEND_BASE_URL}/flow/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Falha na execução do fluxo');
      }

      const executed = payload.result.executedBlocks.join(' → ');
      const resultSummary = `Fluxo executado: ${executed}`;
      setBackendFlowResult(JSON.stringify(payload.result, null, 2));
      setTestSteps([
        { id: 1, label: 'Conectar entrada', status: 'done', detail: `Canal ${setup.entryChannel || 'não informado'} pronto.` },
        { id: 2, label: 'Receber mensagem', status: 'done', detail: `Mensagem recebida: ${testInput}` },
        { id: 3, label: 'Processar pedido', status: 'done', detail: `Resumo: ${parsed.summary}` },
        { id: 4, label: 'Encaminhar para destino', status: 'done', detail: `${parsed.response} Destino: ${setup.destination || 'não informado'}` },
      ]);
      addMessage('assistant', `Teste backend concluído. ${resultSummary}`);
      setFlowStage('tested');
      addExecutionRecord('Testar', `${resultSummary} · ${parsed.response}`, startedAt);
    } catch (error) {
      const message = String(error);
      setMessages((prev) => [...prev, { role: 'assistant', content: `Erro na execução: ${message}` }]);
      setTestSteps((prev) => prev.map((step) => ({ ...step, status: step.status === 'running' ? 'pending' : step.status })));
      addExecutionRecord('Testar', `Erro: ${message}`, startedAt);
    } finally {
      setIsTesting(false);
    }
  };

  const requestChange = () => {
    if (!changeRequest.trim()) return;
    addMessage('assistant', `Ajuste registrado: ${changeRequest}`);
    setChangeRequest('');
  };

  const approveFlow = () => {
    const startedAt = Date.now();
    setFinalApproved(true);
    setFlowStage('approved');
    addMessage('assistant', 'Aprovado. O fluxo está pronto para seguir para a etapa de implementação.');
    addExecutionRecord('Aprovar', `Fluxo aprovado para ${setup.businessName || 'negócio não informado'}.`, startedAt);
  };

  const connectionHint = setup.entryChannel.toLowerCase();
  const showQr = connectionHint.includes('whatsapp') && setup.connectionMethod === 'whatsapp-web';

  return (
    <div style={{ fontFamily: 'Inter, Arial, sans-serif', background: '#020617', color: '#e2e8f0', minHeight: '100vh', padding: 24 }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <h1 style={{ marginTop: 0, marginBottom: 8 }}>Fluxo para testar com dados reais</h1>
        <p style={{ marginTop: 0, marginBottom: 24, color: '#94a3b8' }}>
          Você preenche os dados, eu explico o processo, você testa com uma mensagem real e só depois aprova.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ border: '1px solid #334155', borderRadius: 16, padding: 16, background: '#111827' }}>
            <h3 style={{ marginTop: 0 }}>1. Dados do negócio</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              <input value={setup.businessName} onChange={(e) => updateSetup('businessName', e.target.value)} placeholder="Nome do negócio" style={inputStyle} />
              <input value={setup.businessType} onChange={(e) => updateSetup('businessType', e.target.value)} placeholder="Tipo do negócio (moto, peças, farmácia, delivery...)" style={inputStyle} />
              <input value={setup.contactName} onChange={(e) => updateSetup('contactName', e.target.value)} placeholder="Nome do contato" style={inputStyle} />
              <input value={setup.address} onChange={(e) => updateSetup('address', e.target.value)} placeholder="Endereço" style={inputStyle} />
              <input value={setup.social} onChange={(e) => updateSetup('social', e.target.value)} placeholder="Instagram / Facebook / outra rede" style={inputStyle} />
              <input value={setup.entryChannel} onChange={(e) => updateSetup('entryChannel', e.target.value)} placeholder="Canal de entrada (ex.: WhatsApp Web, Instagram, Telegram)" style={inputStyle} />
              <input value={setup.entryIdentifier} onChange={(e) => updateSetup('entryIdentifier', e.target.value)} placeholder="Número / conta / usuário do canal" style={inputStyle} />
              <input value={setup.destination} onChange={(e) => updateSetup('destination', e.target.value)} placeholder="Destino livre (ex.: cozinha, agenda, equipe, atendimento)" style={inputStyle} />
            </div>

            <h3 style={{ marginTop: 16 }}>2. Conexão e agente</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              <select value={setup.connectionMethod} onChange={(e) => updateSetup('connectionMethod', e.target.value as ConnectionMethod)} style={inputStyle}>
                <option value="whatsapp-web">WhatsApp Web</option>
                <option value="api">API</option>
              </select>
              <input value={setup.agentModel} onChange={(e) => updateSetup('agentModel', e.target.value)} placeholder="Modelo do agente IA (ex.: gemini-2.0-flash)" style={inputStyle} />
              <input value={setup.apiKey} onChange={(e) => updateSetup('apiKey', e.target.value)} placeholder="Chave da API / Gemini" style={inputStyle} />
              <input value={setup.channels.join(', ')} onChange={(e) => updateSetup('channels', e.target.value.split(',').map((item) => item.trim()).filter(Boolean))} placeholder="Canais para usar (ex.: WhatsApp, Instagram, Facebook)" style={inputStyle} />
              <AIConfigPanel
                config={aiConfig}
                onChange={handleAIConfigChange}
                onTestConnection={() => {}}
              />
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button onClick={explainFlow} style={primaryButton}>Explicar fluxo</button>
              <button onClick={runRealTest} disabled={flowStage === 'setup' || isTesting} style={{ ...primaryButton, opacity: flowStage === 'setup' || isTesting ? 0.6 : 1 }}>Testar</button>
              <button onClick={approveFlow} disabled={!finalApproved && flowStage !== 'tested'} style={{ ...successButton, opacity: !finalApproved && flowStage !== 'tested' ? 0.6 : 1 }}>Aprovar</button>
            </div>
          </div>

          <div style={{ border: '1px solid #334155', borderRadius: 16, padding: 16, background: '#111827' }}>
            <h3 style={{ marginTop: 0 }}>3. Processo e teste real</h3>

            <div style={{ border: '1px solid #334155', borderRadius: 12, padding: 12, minHeight: 320, background: '#020617', marginBottom: 12 }}>
              {messages.length === 0 ? (
                <div style={{ color: '#94a3b8' }}>Aqui vai aparecer a explicação do fluxo e depois o teste real.</div>
              ) : (
                messages.map((message, index) => (
                  <div key={index} style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 12, color: message.role === 'user' ? '#38bdf8' : '#a78bfa', marginBottom: 4 }}>
                      {message.role === 'user' ? 'Você' : 'Sistema'}
                    </div>
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{message.content}</div>
                  </div>
                ))
              )}
            </div>

            <div style={{ border: '1px solid #334155', borderRadius: 12, padding: 12, background: '#020617', marginBottom: 12 }}>
              <strong>Conexão de entrada</strong>
              <div style={{ marginTop: 8, color: '#cbd5e1' }}>
                {showQr ? (
                  <>
                    <div style={{ marginBottom: 8 }}>Escaneie o QR Code para conectar o WhatsApp de entrada.</div>
                    <div style={{ width: 140, height: 140, border: '2px dashed #475569', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                      QR CODE
                    </div>
                  </>
                ) : (
                  <div>Use o canal de entrada configurado. Se for Instagram, Telegram ou outro canal, a conexão será feita pelo método correspondente.</div>
                )}
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <strong>Escolher fluxo de exemplo</strong>
              <select
                value={selectedExampleFlowId ?? ''}
                onChange={(e) => setSelectedExampleFlowId(e.target.value)}
                style={{ ...inputStyle, marginTop: 8 }}
              >
                {exampleFlows.length === 0 ? (
                  <option value="">Carregando exemplos...</option>
                ) : (
                  exampleFlows.map((flow) => (
                    <option key={flow.id} value={flow.id}>
                      {flow.name}
                    </option>
                  ))
                )}
              </select>
              <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 8 }}>
                {exampleFlows.find((flow) => flow.id === selectedExampleFlowId)?.description || 'Selecione um fluxo para testar com o backend.'}
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <textarea
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                placeholder="Envie uma mensagem real aqui para testar. Ex.: 'Quero 2 salgados, João, 99999-9999'"
                style={{ width: '100%', minHeight: 90, padding: 10, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#fff' }}
              />
              <button onClick={runRealTest} disabled={flowStage === 'setup' || isTesting || !selectedExampleFlowId} style={{ ...primaryButton, marginTop: 8, opacity: flowStage === 'setup' || isTesting || !selectedExampleFlowId ? 0.6 : 1 }}>
                {isTesting ? 'Testando...' : 'Executar fluxo no backend'}
              </button>
            </div>
            {backendFlowResult ? (
              <div style={{ marginTop: 12, padding: 12, background: '#020617', border: '1px solid #334155', borderRadius: 8, whiteSpace: 'pre-wrap', fontSize: 13, color: '#cbd5e1' }}>
                <strong>Resultado do backend:</strong>
                <pre style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{backendFlowResult}</pre>
              </div>
            ) : null}

            {flowStage === 'tested' ? (
              <div style={{ marginBottom: 12 }}>
                <div style={{ color: '#94a3b8', marginBottom: 6 }}>Está tudo conforme? Se quiser alterar algo, digite abaixo.</div>
                <textarea
                  value={changeRequest}
                  onChange={(e) => setChangeRequest(e.target.value)}
                  placeholder="Descreva ajustes, se houver..."
                  style={{ width: '100%', minHeight: 70, padding: 10, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#fff' }}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button onClick={requestChange} style={primaryButton}>Salvar ajuste</button>
                  <button onClick={approveFlow} style={successButton}>Aprovar</button>
                </div>
              </div>
            ) : null}

            <div>
              <strong>Passos do teste</strong>
              <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
                {testSteps.map((step) => (
                  <div key={step.id} style={{ border: '1px solid #334155', borderRadius: 8, padding: 10, background: '#020617' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <strong>{step.label}</strong>
                      <span style={{ color: step.status === 'done' ? '#86efac' : step.status === 'running' ? '#fbbf24' : '#94a3b8' }}>
                        {step.status === 'done' ? 'concluído' : step.status === 'running' ? 'rodando' : 'aguardando'}
                      </span>
                    </div>
                    <div style={{ color: '#cbd5e1', fontSize: 13 }}>{step.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ border: '1px solid #334155', borderRadius: 16, padding: 16, background: '#111827', marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>4. Construtor de workflow</h3>
          <WorkflowBuilder
            nodes={workflowNodes}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            onUpdateNode={handleUpdateNode}
          />
        </div>

        <div style={{ border: '1px solid #334155', borderRadius: 16, padding: 16, background: '#111827', marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>5. Histórico de execução</h3>
          <ExecutionHistory records={executionRecords} />
        </div>
      </div>
    </div>
  );
}

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid #334155',
  background: '#0f172a',
  color: '#fff',
};

const primaryButton: CSSProperties = {
  padding: '10px 14px',
  borderRadius: 8,
  border: 'none',
  background: '#2563eb',
  color: '#fff',
  cursor: 'pointer',
};

const successButton: CSSProperties = {
  padding: '10px 14px',
  borderRadius: 8,
  border: 'none',
  background: '#16a34a',
  color: '#fff',
  cursor: 'pointer',
};

export default App;
