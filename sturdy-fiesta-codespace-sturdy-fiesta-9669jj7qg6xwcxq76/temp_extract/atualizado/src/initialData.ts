import type { WorkflowState, PlaygroundData } from './types';

export const initialWorkflow: WorkflowState = {
  id: 'workflow-1',
  title: 'Carrinho Abandonado',
  nodes: [
    {
      id: 'trigger-1',
      type: 'trigger',
      label: 'Gatilho',
      description: 'Cliente abandona carrinho sem concluir compra',
      variables: ['customerName', 'abandonedItems'],
    },
    {
      id: 'agent-1',
      type: 'agent',
      label: 'Agente IA',
      role: 'Vendedor de e-commerce premium',
      prompt:
        'Você é um agente de vendas para e-commerce. Crie uma mensagem persuasiva para {customerName} sobre os itens deixados no carrinho: {abandonedItems}. Seja breve, amigável e incentive a conclusão da compra.',
      temperature: 0.7,
    },
    {
      id: 'action-1',
      type: 'action',
      label: 'Ação',
      channel: 'whatsapp',
      message: 'Mensagem pronta para envio via WhatsApp.',
    },
  ],
  aiConfig: {
    provider: 'gemini',
    apiKey: '',
    useRealAI: false,
    model: 'gemini-1.5-flash',
    temperature: 0.7,
  },
};

export const initialPlaygroundData: PlaygroundData = {
  customerName: 'Ana',
  abandonedItems: 'Tênis esportivo, mochila preta',
  channel: 'whatsapp',
  context: 'Carrinho abandonado há 2 horas',
};

export const sampleTemplates = [
  {
    title: 'Carrinho Abandonado',
    description: 'Recuperação de vendas com mensagem persuasiva',
  },
  {
    title: 'Copywriter de Instagram',
    description: 'Geração de conteúdo para engajamento e vendas',
  },
  {
    title: 'Atendimento de WhatsApp',
    description: 'Suporte e qualificação de leads em tempo real',
  },
];
