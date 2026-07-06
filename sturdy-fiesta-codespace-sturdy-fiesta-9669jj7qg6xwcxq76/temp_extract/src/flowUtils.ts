export type ConnectionMethod = 'whatsapp-web' | 'api';

export type BusinessSetup = {
  businessName: string;
  businessType: string;
  contactName: string;
  address: string;
  social: string;
  entryChannel: string;
  entryIdentifier: string;
  destination: string;
  connectionMethod: ConnectionMethod;
  agentModel: string;
  apiKey: string;
  channels: string[];
};

export type ParsedMessage = {
  intent: 'pedido' | 'atendimento' | 'outro';
  summary: string;
  items: string[];
  response: string;
};

export function buildApprovalSummary(setup: BusinessSetup): string[] {
  return [
    `Negócio: ${setup.businessName || 'não informado'}`,
    `Tipo: ${setup.businessType || 'não informado'}`,
    `Canal de entrada: ${setup.entryChannel || 'não informado'}`,
    `Identificador: ${setup.entryIdentifier || 'não informado'}`,
    `Destino: ${setup.destination || 'não informado'}`,
    `Canais: ${setup.channels.length > 0 ? setup.channels.join(', ') : 'não informado'}`,
    `Conexão: ${setup.connectionMethod === 'whatsapp-web' ? 'WhatsApp Web' : 'API'}`,
    `Agente IA: ${setup.agentModel || 'não informado'}`,
    `Chave: ${setup.apiKey ? 'informada' : 'não informada'}`,
  ];
}

export function parseIncomingMessage(message: string): ParsedMessage {
  const normalized = message.trim();
  const lower = normalized.toLowerCase();
  const intent = lower.includes('atendimento') || lower.includes('duvida') || lower.includes('ajuda')
    ? 'atendimento'
    : lower.includes('pedido') || lower.includes('quero') || lower.includes('comprar') || lower.includes('preciso')
      ? 'pedido'
      : 'outro';

  const items = normalized
    .split(/[,;]|\s+e\s+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 4);

  const summary = items.length > 0 ? items.join(' · ') : 'Mensagem recebida sem detalhes extras.';

  const response = intent === 'pedido'
    ? `Pedido recebido. Vou organizar e encaminhar para o destino configurado.`
    : intent === 'atendimento'
      ? `Atendimento registrado. Vou responder com base nas regras do fluxo.`
      : `Mensagem recebida. Vou processar conforme a configuração do fluxo.`;

  return { intent, summary, items, response };
}
