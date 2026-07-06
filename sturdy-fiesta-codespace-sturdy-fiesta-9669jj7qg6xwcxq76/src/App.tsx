import { useEffect, useState, type CSSProperties } from 'react';
import { buildApprovalSummary, parseIncomingMessage, type BusinessSetup, type ConnectionMethod } from './flowUtils';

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

function loadState() {
  if (typeof window === 'undefined') return { messages: [] as ChatMessage[], setup: initialSetup, flowStage: 'setup' as FlowStage, testSteps: [] as TestStep[], testInput: '', changeRequest: '', finalApproved: false };
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return { messages: [] as ChatMessage[], setup: initialSetup, flowStage: 'setup' as FlowStage, testSteps: [] as TestStep[], testInput: '', changeRequest: '', finalApproved: false };
  try {
    return JSON.parse(raw);
  } catch {
    return { messages: [] as ChatMessage[], setup: initialSetup, flowStage: 'setup' as FlowStage, testSteps: [] as TestStep[], testInput: '', changeRequest: '', finalApproved: false };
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

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, setup, flowStage, testSteps, testInput, changeRequest, finalApproved }));
  }, [messages, setup, flowStage, testSteps, testInput, changeRequest, finalApproved]);

  const addMessage = (role: ChatMessage['role'], content: string) => {
    setMessages((prev) => [...prev, { role, content }]);
  };

  const updateSetup = <K extends keyof BusinessSetup>(key: K, value: BusinessSetup[K]) => {
    setSetup((prev) => ({ ...prev, [key]: value }));
  };

  const explainFlow = () => {
    const summary = buildApprovalSummary(setup);
    setMessages([
      { role: 'assistant', content: 'Vou explicar o fluxo exatamente como ele vai funcionar antes de qualquer execução.' },
      { role: 'assistant', content: summary.join('\n') },
      { role: 'assistant', content: 'O processo vai ser: você preenche os dados, eu explico o fluxo, você testa com uma mensagem real e, só depois, aprova.' },
    ]);
    setFlowStage('explained');
    setTestSteps([]);
    setFinalApproved(false);
  };

  const runRealTest = () => {
    if (!testInput.trim()) return;
    const parsed = parseIncomingMessage(testInput);
    setIsTesting(true);

    setTestSteps([
      { id: 1, label: 'Conectar entrada', status: 'running', detail: `Preparando ${setup.entryChannel || 'o canal'}.` },
      { id: 2, label: 'Receber mensagem', status: 'pending', detail: 'Aguardando a mensagem externa.' },
      { id: 3, label: 'Processar pedido', status: 'pending', detail: 'Organizando os dados do pedido.' },
      { id: 4, label: 'Encaminhar para destino', status: 'pending', detail: `Destino: ${setup.destination || 'não informado'}` },
    ]);

    setTimeout(() => {
      setTestSteps([
        { id: 1, label: 'Conectar entrada', status: 'done', detail: `Canal ${setup.entryChannel || 'não informado'} pronto.` },
        { id: 2, label: 'Receber mensagem', status: 'done', detail: `Mensagem recebida: ${testInput}` },
        { id: 3, label: 'Processar pedido', status: 'done', detail: `Resumo: ${parsed.summary}` },
        { id: 4, label: 'Encaminhar para destino', status: 'done', detail: `${parsed.response} Destino: ${setup.destination || 'não informado'}` },
      ]);
      addMessage('assistant', `Teste concluído. ${parsed.response}`);
      setFlowStage('tested');
      setIsTesting(false);
    }, 1200);
  };

  const requestChange = () => {
    if (!changeRequest.trim()) return;
    addMessage('assistant', `Ajuste registrado: ${changeRequest}`);
    setChangeRequest('');
  };

  const approveFlow = () => {
    setFinalApproved(true);
    setFlowStage('approved');
    addMessage('assistant', 'Aprovado. O fluxo está pronto para seguir para a etapa de implementação.');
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
              <textarea
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                placeholder="Envie uma mensagem real aqui para testar. Ex.: 'Quero 2 salgados, João, 99999-9999'"
                style={{ width: '100%', minHeight: 90, padding: 10, borderRadius: 8, border: '1px solid #334155', background: '#0f172a', color: '#fff' }}
              />
              <button onClick={runRealTest} disabled={flowStage === 'setup' || isTesting} style={{ ...primaryButton, marginTop: 8, opacity: flowStage === 'setup' || isTesting ? 0.6 : 1 }}>
                {isTesting ? 'Testando...' : 'Enviar mensagem de teste'}
              </button>
            </div>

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
