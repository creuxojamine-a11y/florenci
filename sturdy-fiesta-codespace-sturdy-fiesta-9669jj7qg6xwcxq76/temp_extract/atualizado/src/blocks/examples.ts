import type { AutomationFlow } from './types';

/**
 * Exemplos estáticos de fluxos montados com a estrutura de blocos.
 * Servem como referência de composição — sem execução.
 */

export const exampleMessageToDestinationFlow: AutomationFlow = {
  id: 'flow-message-to-destination',
  name: 'Mensagem recebida → IA → Destino',
  description: 'Fluxo genérico para receber mensagem, processar com IA e encaminhar.',
  version: '1.0.0',
  variables: [
    { key: 'businessName', label: 'Nome do negócio', type: 'string' },
    { key: 'destination', label: 'Destino', type: 'string' },
  ],
  blocks: [
    {
      id: 'block-trigger',
      kind: 'trigger.message',
      label: 'Mensagem recebida',
      enabled: true,
      config: { channel: 'whatsapp', identifier: '' },
      position: { x: 0, y: 0 },
    },
    {
      id: 'block-classify',
      kind: 'ai.classify',
      label: 'Classificar intenção',
      enabled: true,
      config: { labels: ['pedido', 'atendimento', 'outro'], model: 'gemini-1.5-flash' },
      position: { x: 280, y: 0 },
    },
    {
      id: 'block-agent',
      kind: 'ai.agent',
      label: 'Agente de atendimento',
      enabled: true,
      config: {
        role: 'Atendente',
        prompt: 'Processe a mensagem e gere resumo para o destino.',
        model: 'gemini-1.5-flash',
        temperature: 0.7,
        provider: 'gemini',
      },
      position: { x: 560, y: 0 },
    },
    {
      id: 'block-notify',
      kind: 'communication.notify',
      label: 'Encaminhar para destino',
      enabled: true,
      config: { destination: '{{destination}}', title: 'Novo atendimento', body: '' },
      position: { x: 840, y: 0 },
    },
    {
      id: 'block-end',
      kind: 'flow.end',
      label: 'Encerrar',
      enabled: true,
      config: { status: 'success', message: 'Fluxo concluído.' },
      position: { x: 1120, y: 0 },
    },
  ],
  connections: [
    {
      id: 'conn-1',
      fromBlockId: 'block-trigger',
      fromPortId: 'message',
      toBlockId: 'block-classify',
      toPortId: 'text',
    },
    {
      id: 'conn-2',
      fromBlockId: 'block-classify',
      fromPortId: 'label',
      toBlockId: 'block-agent',
      toPortId: 'context',
    },
    {
      id: 'conn-3',
      fromBlockId: 'block-agent',
      fromPortId: 'response',
      toBlockId: 'block-notify',
      toPortId: 'event',
    },
    {
      id: 'conn-4',
      fromBlockId: 'block-notify',
      fromPortId: 'ack',
      toBlockId: 'block-end',
      toPortId: 'result',
    },
  ],
  metadata: {
    template: 'generic-inbound',
  },
};

export const exampleScheduledReportFlow: AutomationFlow = {
  id: 'flow-scheduled-report',
  name: 'Relatório agendado → HTTP → Notificação',
  description: 'Fluxo genérico para consultar API externa e notificar resultado.',
  version: '1.0.0',
  variables: [],
  blocks: [
    {
      id: 'block-schedule',
      kind: 'trigger.schedule',
      label: 'Agendamento diário',
      enabled: true,
      config: { cron: '0 8 * * *', timezone: 'America/Sao_Paulo' },
      position: { x: 0, y: 0 },
    },
    {
      id: 'block-http',
      kind: 'integration.http_request',
      label: 'Buscar dados',
      enabled: true,
      config: { url: 'https://api.exemplo.com/relatorio', method: 'GET', headers: {} },
      position: { x: 280, y: 0 },
    },
    {
      id: 'block-transform',
      kind: 'data.transform',
      label: 'Formatar relatório',
      enabled: true,
      config: { mapping: {} },
      position: { x: 560, y: 0 },
    },
    {
      id: 'block-send',
      kind: 'communication.send_message',
      label: 'Enviar resumo',
      enabled: true,
      config: { channel: 'email', destination: 'equipe@exemplo.com', message: '' },
      position: { x: 840, y: 0 },
    },
    {
      id: 'block-end',
      kind: 'flow.end',
      label: 'Encerrar',
      enabled: true,
      config: { status: 'success' },
      position: { x: 1120, y: 0 },
    },
  ],
  connections: [
    {
      id: 'conn-1',
      fromBlockId: 'block-schedule',
      fromPortId: 'tick',
      toBlockId: 'block-http',
      toPortId: 'body',
    },
    {
      id: 'conn-2',
      fromBlockId: 'block-http',
      fromPortId: 'response',
      toBlockId: 'block-transform',
      toPortId: 'input',
    },
    {
      id: 'conn-3',
      fromBlockId: 'block-transform',
      fromPortId: 'output',
      toBlockId: 'block-send',
      toPortId: 'payload',
    },
    {
      id: 'conn-4',
      fromBlockId: 'block-send',
      fromPortId: 'delivery',
      toBlockId: 'block-end',
      toPortId: 'result',
    },
  ],
};

export const exampleOrderPaymentFlow: AutomationFlow = {
  id: 'flow-order-payment',
  name: 'Pedido com estoque e pagamento',
  description: 'Fluxo que verifica estoque, grava pedido e cria checkout Mercado Pago.',
  version: '1.0.0',
  variables: [],
  blocks: [
    {
      id: 'block-trigger-manual',
      kind: 'trigger.manual',
      label: 'Entrada de pedido',
      enabled: true,
      config: {
        samplePayload: {
          customerName: 'Cliente Exemplo',
          customerPhone: '+5511999999999',
          totalAmount: 199.9,
          sku: 'prod-123',
          quantity: 1,
        },
      },
      position: { x: 0, y: 0 },
    },
    {
      id: 'block-check-stock',
      kind: 'integration.database',
      label: 'Verificar estoque',
      enabled: true,
      config: {
        operation: 'select',
        query: 'SELECT id, sku, name, stock, price FROM products WHERE sku = $1',
        paramOrder: ['sku'],
        connection: 'default',
      },
      position: { x: 320, y: -80 },
    },
    {
      id: 'block-create-order',
      kind: 'integration.database',
      label: 'Criar pedido',
      enabled: true,
      config: {
        operation: 'insert',
        query: `WITH new_order AS (
  INSERT INTO orders (customer_name, customer_phone, total_amount)
  VALUES ($1, $2, $3)
  RETURNING id, customer_name, customer_phone, total_amount, status
)
INSERT INTO order_items (order_id, product_id, quantity, unit_price)
VALUES ((SELECT id FROM new_order), (SELECT id FROM products WHERE sku = $4), $5, (SELECT price FROM products WHERE sku = $4))
RETURNING (SELECT id FROM new_order) AS order_id, $4 AS sku, $5 AS quantity`,
        paramOrder: ['customerName', 'customerPhone', 'totalAmount', 'sku', 'quantity'],
        connection: 'default',
      },
      position: { x: 320, y: 120 },
    },
    {
      id: 'block-update-stock',
      kind: 'integration.database',
      label: 'Atualizar estoque',
      enabled: true,
      config: {
        operation: 'update',
        query: 'UPDATE products SET stock = stock - $1 WHERE sku = $2 RETURNING sku, stock',
        paramOrder: ['quantity', 'sku'],
        connection: 'default',
      },
      position: { x: 640, y: 0 },
    },
    {
      id: 'block-payment',
      kind: 'integration.payment',
      label: 'Gerar pagamento',
      enabled: true,
      config: {
        currency: 'BRL',
        description: 'Pedido de teste CommerceFlow',
      },
      position: { x: 960, y: 0 },
    },
    {
      id: 'block-notify-payment',
      kind: 'communication.notify',
      label: 'Notificar checkout',
      enabled: true,
      config: {
        destination: '{{customerEmail}}',
        title: 'Pagamento criado',
        body: 'Checkout pronto: {{checkoutUrl}}',
      },
      position: { x: 1280, y: 0 },
    },
    {
      id: 'block-end',
      kind: 'flow.end',
      label: 'Encerrar',
      enabled: true,
      config: { status: 'success', message: 'Pedido registrado e checkout gerado.' },
      position: { x: 1600, y: 0 },
    },
  ],
  connections: [
    {
      id: 'conn-1',
      fromBlockId: 'block-trigger-manual',
      fromPortId: 'input',
      toBlockId: 'block-check-stock',
      toPortId: 'params',
    },
    {
      id: 'conn-2',
      fromBlockId: 'block-trigger-manual',
      fromPortId: 'input',
      toBlockId: 'block-create-order',
      toPortId: 'params',
    },
    {
      id: 'conn-3',
      fromBlockId: 'block-trigger-manual',
      fromPortId: 'input',
      toBlockId: 'block-update-stock',
      toPortId: 'params',
    },
    {
      id: 'conn-4',
      fromBlockId: 'block-trigger-manual',
      fromPortId: 'input',
      toBlockId: 'block-payment',
      toPortId: 'order',
    },
    {
      id: 'conn-5',
      fromBlockId: 'block-payment',
      fromPortId: 'checkoutUrl',
      toBlockId: 'block-notify-payment',
      toPortId: 'event',
    },
    {
      id: 'conn-6',
      fromBlockId: 'block-notify-payment',
      fromPortId: 'ack',
      toBlockId: 'block-end',
      toPortId: 'result',
    },
  ],
  metadata: {
    template: 'order-payment',
  },
};

export const EXAMPLE_FLOWS: AutomationFlow[] = [
  exampleMessageToDestinationFlow,
  exampleScheduledReportFlow,
  exampleOrderPaymentFlow,
];
