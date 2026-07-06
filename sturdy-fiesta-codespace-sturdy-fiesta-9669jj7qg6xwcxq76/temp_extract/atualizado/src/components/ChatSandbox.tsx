import { useState } from 'react';

interface ChatSandboxProps {
  agentRole: string;
  prompt: string;
}

export function ChatSandbox({ agentRole, prompt }: ChatSandboxProps) {
  const [messages, setMessages] = useState<string[]>([
    `Olá! Eu sou ${agentRole}. Como posso ajudar hoje?`,
  ]);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, `Cliente: ${input}`, `Agente: ${prompt.replace('{customerName}', 'cliente')} ${input}`]);
    setInput('');
  };

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, background: '#fff' }}>
      <h3 style={{ marginTop: 0 }}>Sandbox de Conversa</h3>
      <div style={{ border: '1px solid #d1d5db', borderRadius: 8, padding: 12, minHeight: 220, marginBottom: 12 }}>
        {messages.map((message, index) => (
          <div key={index} style={{ marginBottom: 8 }}>{message}</div>
        ))}
      </div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Digite aqui..."
        style={{ width: '100%', marginBottom: 8 }}
      />
      <button onClick={sendMessage}>Enviar</button>
    </div>
  );
}
