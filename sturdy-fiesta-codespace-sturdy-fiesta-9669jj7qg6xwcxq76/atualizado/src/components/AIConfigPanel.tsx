import type { AIConfig, Provider } from '../types';

interface AIConfigPanelProps {
  config: AIConfig;
  onChange: (config: AIConfig) => void;
  onTestConnection: () => void;
}

const providerLabel: Record<Provider, string> = {
  gemini: 'Google Gemini',
  openai: 'OpenAI',
  anthropic: 'Anthropic',
};

export function AIConfigPanel({ config, onChange, onTestConnection }: AIConfigPanelProps) {
  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 16, background: '#fff' }}>
      <h3 style={{ marginTop: 0 }}>Configuração de IA</h3>
      <label>Provedor</label>
      <select
        value={config.provider}
        onChange={(e) => onChange({ ...config, provider: e.target.value as Provider })}
        style={{ display: 'block', width: '100%', marginBottom: 8 }}
      >
        {Object.entries(providerLabel).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <label>Chave da API</label>
      <input
        value={config.apiKey}
        onChange={(e) => onChange({ ...config, apiKey: e.target.value })}
        placeholder="Digite sua chave"
        style={{ display: 'block', width: '100%', marginBottom: 8 }}
      />

      <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          type="checkbox"
          checked={config.useRealAI}
          onChange={(e) => onChange({ ...config, useRealAI: e.target.checked })}
        />
        Usar IA real
      </label>

      <label>Modelo</label>
      <input
        value={config.model}
        onChange={(e) => onChange({ ...config, model: e.target.value })}
        style={{ display: 'block', width: '100%', marginBottom: 8 }}
      />

      <label>Temperatura</label>
      <input
        type="range"
        min="0"
        max="1"
        step="0.1"
        value={config.temperature}
        onChange={(e) => onChange({ ...config, temperature: Number(e.target.value) })}
        style={{ display: 'block', width: '100%', marginBottom: 8 }}
      />

      <button onClick={onTestConnection} style={{ marginRight: 8 }}>
        Testar conexão
      </button>
      <button onClick={() => onChange({ ...config })}>Salvar configurações</button>
    </div>
  );
}
