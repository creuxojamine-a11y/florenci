import type { BlockCatalog, BlockCatalogIndex, BlockSchema } from './types';

const triggerWebhook: BlockSchema = {
  kind: 'trigger.webhook',
  category: 'trigger',
  label: 'Webhook',
  description: 'Inicia o fluxo ao receber uma requisição HTTP externa.',
  version: '1.0.0',
  tags: ['entrada', 'http', 'evento'],
  inputs: [],
  outputs: [{ id: 'payload', label: 'Payload', dataType: 'object', required: true }],
  configFields: [
    { key: 'path', label: 'Caminho', type: 'string', required: true, placeholder: '/webhooks/pedido' },
    { key: 'method', label: 'Método', type: 'select', required: true, default: 'POST', options: [
      { value: 'POST', label: 'POST' },
      { value: 'GET', label: 'GET' },
      { value: 'PUT', label: 'PUT' },
    ]},
    { key: 'secret', label: 'Segredo de validação', type: 'secret' },
  ],
};

const triggerSchedule: BlockSchema = {
  kind: 'trigger.schedule',
  category: 'trigger',
  label: 'Agendamento',
  description: 'Dispara o fluxo em intervalos ou horários definidos.',
  version: '1.0.0',
  tags: ['cron', 'tempo', 'recorrente'],
  inputs: [],
  outputs: [{ id: 'tick', label: 'Disparo', dataType: 'event', required: true }],
  configFields: [
    { key: 'cron', label: 'Expressão cron', type: 'cron', required: true, placeholder: '0 9 * * *' },
    { key: 'timezone', label: 'Fuso horário', type: 'string', default: 'America/Sao_Paulo' },
  ],
};

const triggerMessage: BlockSchema = {
  kind: 'trigger.message',
  category: 'trigger',
  label: 'Mensagem recebida',
  description: 'Inicia o fluxo quando uma mensagem chega em um canal.',
  version: '1.0.0',
  tags: ['whatsapp', 'chat', 'entrada'],
  inputs: [],
  outputs: [{ id: 'message', label: 'Mensagem', dataType: 'message', required: true }],
  configFields: [
    { key: 'channel', label: 'Canal', type: 'channel', required: true },
    { key: 'identifier', label: 'Identificador', type: 'string', placeholder: 'Número, conta ou inbox' },
    { key: 'filter', label: 'Filtro', type: 'text', description: 'Palavras-chave ou padrão opcional.' },
  ],
};

const triggerManual: BlockSchema = {
  kind: 'trigger.manual',
  category: 'trigger',
  label: 'Disparo manual',
  description: 'Permite iniciar o fluxo manualmente ou via teste.',
  version: '1.0.0',
  tags: ['teste', 'sandbox'],
  inputs: [],
  outputs: [{ id: 'input', label: 'Entrada', dataType: 'any' }],
  configFields: [
    { key: 'samplePayload', label: 'Payload de exemplo', type: 'json' },
  ],
};

const logicCondition: BlockSchema = {
  kind: 'logic.condition',
  category: 'logic',
  label: 'Condição',
  description: 'Segue caminhos diferentes conforme uma regra.',
  version: '1.0.0',
  tags: ['if', 'regra'],
  inputs: [{ id: 'value', label: 'Valor', dataType: 'any', required: true }],
  outputs: [
    { id: 'true', label: 'Verdadeiro', dataType: 'any' },
    { id: 'false', label: 'Falso', dataType: 'any' },
  ],
  configFields: [
    { key: 'field', label: 'Campo', type: 'variable', required: true },
    { key: 'operator', label: 'Operador', type: 'select', required: true, options: [
      { value: 'equals', label: 'Igual a' },
      { value: 'contains', label: 'Contém' },
      { value: 'greater_than', label: 'Maior que' },
      { value: 'exists', label: 'Existe' },
    ]},
    { key: 'compareValue', label: 'Comparar com', type: 'string' },
  ],
};

const logicBranch: BlockSchema = {
  kind: 'logic.branch',
  category: 'logic',
  label: 'Ramificação',
  description: 'Divide o fluxo em múltiplos caminhos nomeados.',
  version: '1.0.0',
  tags: ['split', 'rotas'],
  inputs: [{ id: 'input', label: 'Entrada', dataType: 'any', required: true }],
  outputs: [
    { id: 'route_a', label: 'Rota A', dataType: 'any' },
    { id: 'route_b', label: 'Rota B', dataType: 'any' },
    { id: 'default', label: 'Padrão', dataType: 'any' },
  ],
  configFields: [
    { key: 'routes', label: 'Rotas', type: 'json', description: 'Lista de rotas e critérios.' },
  ],
};

const logicSwitch: BlockSchema = {
  kind: 'logic.switch',
  category: 'logic',
  label: 'Alternador',
  description: 'Escolhe uma saída com base no valor de um campo.',
  version: '1.0.0',
  tags: ['case', 'match'],
  inputs: [{ id: 'input', label: 'Entrada', dataType: 'any', required: true }],
  outputs: [{ id: 'matched', label: 'Correspondente', dataType: 'any' }],
  configFields: [
    { key: 'field', label: 'Campo', type: 'variable', required: true },
    { key: 'cases', label: 'Casos', type: 'json', required: true },
  ],
};

const logicLoop: BlockSchema = {
  kind: 'logic.loop',
  category: 'logic',
  label: 'Repetição',
  description: 'Executa o fluxo para cada item de uma lista.',
  version: '1.0.0',
  tags: ['foreach', 'batch'],
  inputs: [{ id: 'items', label: 'Itens', dataType: 'array', required: true }],
  outputs: [
    { id: 'item', label: 'Item atual', dataType: 'any' },
    { id: 'done', label: 'Concluído', dataType: 'array' },
  ],
  configFields: [
    { key: 'maxIterations', label: 'Máximo de iterações', type: 'number', default: 100 },
  ],
};

const dataTransform: BlockSchema = {
  kind: 'data.transform',
  category: 'data',
  label: 'Transformar dados',
  description: 'Reorganiza campos e formatos de um objeto.',
  version: '1.0.0',
  tags: ['map', 'shape'],
  inputs: [{ id: 'input', label: 'Entrada', dataType: 'object', required: true }],
  outputs: [{ id: 'output', label: 'Saída', dataType: 'object', required: true }],
  configFields: [
    { key: 'mapping', label: 'Mapeamento', type: 'json', required: true },
  ],
};

const dataFilter: BlockSchema = {
  kind: 'data.filter',
  category: 'data',
  label: 'Filtrar',
  description: 'Mantém apenas registros que atendem a critérios.',
  version: '1.0.0',
  tags: ['where', 'query'],
  inputs: [{ id: 'input', label: 'Entrada', dataType: 'array', required: true }],
  outputs: [{ id: 'output', label: 'Filtrado', dataType: 'array', required: true }],
  configFields: [
    { key: 'rules', label: 'Regras', type: 'json', required: true },
  ],
};

const dataMap: BlockSchema = {
  kind: 'data.map',
  category: 'data',
  label: 'Mapear campos',
  description: 'Renomeia ou projeta campos específicos.',
  version: '1.0.0',
  tags: ['pick', 'rename'],
  inputs: [{ id: 'input', label: 'Entrada', dataType: 'object', required: true }],
  outputs: [{ id: 'output', label: 'Saída', dataType: 'object', required: true }],
  configFields: [
    { key: 'fields', label: 'Campos', type: 'json', required: true },
  ],
};

const dataMerge: BlockSchema = {
  kind: 'data.merge',
  category: 'data',
  label: 'Mesclar',
  description: 'Combina múltiplas entradas em um único objeto.',
  version: '1.0.0',
  tags: ['join', 'combine'],
  inputs: [
    { id: 'input_a', label: 'Entrada A', dataType: 'any' },
    { id: 'input_b', label: 'Entrada B', dataType: 'any', multiple: true },
  ],
  outputs: [{ id: 'output', label: 'Mesclado', dataType: 'object', required: true }],
  configFields: [
    { key: 'strategy', label: 'Estratégia', type: 'select', default: 'shallow', options: [
      { value: 'shallow', label: 'Superficial' },
      { value: 'deep', label: 'Profunda' },
    ]},
  ],
};

const dataSetVariable: BlockSchema = {
  kind: 'data.set_variable',
  category: 'data',
  label: 'Definir variável',
  description: 'Grava um valor no contexto do fluxo.',
  version: '1.0.0',
  tags: ['state', 'context'],
  inputs: [{ id: 'value', label: 'Valor', dataType: 'any' }],
  outputs: [{ id: 'output', label: 'Valor', dataType: 'any' }],
  configFields: [
    { key: 'variable', label: 'Variável', type: 'variable', required: true },
    { key: 'value', label: 'Valor fixo', type: 'json' },
  ],
};

const aiAgent: BlockSchema = {
  kind: 'ai.agent',
  category: 'ai',
  label: 'Agente IA',
  description: 'Executa um agente com papel, prompt e contexto.',
  version: '1.0.0',
  tags: ['llm', 'assistant'],
  inputs: [{ id: 'context', label: 'Contexto', dataType: 'object' }],
  outputs: [{ id: 'response', label: 'Resposta', dataType: 'string', required: true }],
  configFields: [
    { key: 'role', label: 'Papel', type: 'text', required: true },
    { key: 'prompt', label: 'Prompt', type: 'text', required: true },
    { key: 'model', label: 'Modelo', type: 'string', required: true },
    { key: 'temperature', label: 'Temperatura', type: 'number', default: 0.7 },
    { key: 'provider', label: 'Provedor', type: 'select', options: [
      { value: 'gemini', label: 'Gemini' },
      { value: 'openai', label: 'OpenAI' },
      { value: 'anthropic', label: 'Anthropic' },
    ]},
  ],
};

const aiPrompt: BlockSchema = {
  kind: 'ai.prompt',
  category: 'ai',
  label: 'Prompt',
  description: 'Gera texto a partir de um template e variáveis.',
  version: '1.0.0',
  tags: ['llm', 'template'],
  inputs: [{ id: 'variables', label: 'Variáveis', dataType: 'object' }],
  outputs: [{ id: 'text', label: 'Texto', dataType: 'string', required: true }],
  configFields: [
    { key: 'template', label: 'Template', type: 'text', required: true },
    { key: 'model', label: 'Modelo', type: 'string', required: true },
  ],
};

const aiClassify: BlockSchema = {
  kind: 'ai.classify',
  category: 'ai',
  label: 'Classificar',
  description: 'Identifica intenção, categoria ou sentimento de um texto.',
  version: '1.0.0',
  tags: ['intent', 'label'],
  inputs: [{ id: 'text', label: 'Texto', dataType: 'string', required: true }],
  outputs: [{ id: 'label', label: 'Classe', dataType: 'string', required: true }],
  configFields: [
    { key: 'labels', label: 'Classes', type: 'json', required: true },
    { key: 'model', label: 'Modelo', type: 'string', required: true },
  ],
};

const aiExtract: BlockSchema = {
  kind: 'ai.extract',
  category: 'ai',
  label: 'Extrair dados',
  description: 'Obtém campos estruturados a partir de texto livre.',
  version: '1.0.0',
  tags: ['parser', 'entities'],
  inputs: [{ id: 'text', label: 'Texto', dataType: 'string', required: true }],
  outputs: [{ id: 'fields', label: 'Campos', dataType: 'object', required: true }],
  configFields: [
    { key: 'schema', label: 'Esquema', type: 'json', required: true },
    { key: 'model', label: 'Modelo', type: 'string', required: true },
  ],
};

const communicationSendMessage: BlockSchema = {
  kind: 'communication.send_message',
  category: 'communication',
  label: 'Enviar mensagem',
  description: 'Envia conteúdo para um canal de comunicação.',
  version: '1.0.0',
  tags: ['whatsapp', 'sms', 'email'],
  inputs: [{ id: 'payload', label: 'Conteúdo', dataType: 'message', required: true }],
  outputs: [{ id: 'delivery', label: 'Entrega', dataType: 'object' }],
  configFields: [
    { key: 'channel', label: 'Canal', type: 'channel', required: true },
    { key: 'destination', label: 'Destino', type: 'string', required: true },
    { key: 'message', label: 'Mensagem', type: 'text' },
  ],
};

const communicationNotify: BlockSchema = {
  kind: 'communication.notify',
  category: 'communication',
  label: 'Notificar equipe',
  description: 'Alerta uma equipe ou destino interno.',
  version: '1.0.0',
  tags: ['alert', 'internal'],
  inputs: [{ id: 'event', label: 'Evento', dataType: 'object', required: true }],
  outputs: [{ id: 'ack', label: 'Confirmação', dataType: 'object' }],
  configFields: [
    { key: 'destination', label: 'Destino', type: 'string', required: true },
    { key: 'title', label: 'Título', type: 'string', required: true },
    { key: 'body', label: 'Corpo', type: 'text' },
  ],
};

const communicationReply: BlockSchema = {
  kind: 'communication.reply',
  category: 'communication',
  label: 'Responder',
  description: 'Responde no mesmo canal da mensagem de origem.',
  version: '1.0.0',
  tags: ['chat', 'inbound'],
  inputs: [{ id: 'message', label: 'Mensagem original', dataType: 'message', required: true }],
  outputs: [{ id: 'sent', label: 'Resposta enviada', dataType: 'message' }],
  configFields: [
    { key: 'replyText', label: 'Resposta', type: 'text' },
    { key: 'useTemplate', label: 'Usar template', type: 'boolean', default: false },
  ],
};

const integrationHttpRequest: BlockSchema = {
  kind: 'integration.http_request',
  category: 'integration',
  label: 'Requisição HTTP',
  description: 'Chama uma API externa via HTTP.',
  version: '1.0.0',
  tags: ['api', 'rest'],
  inputs: [{ id: 'body', label: 'Corpo', dataType: 'object' }],
  outputs: [{ id: 'response', label: 'Resposta', dataType: 'object', required: true }],
  configFields: [
    { key: 'url', label: 'URL', type: 'url', required: true },
    { key: 'method', label: 'Método', type: 'select', required: true, default: 'GET', options: [
      { value: 'GET', label: 'GET' },
      { value: 'POST', label: 'POST' },
      { value: 'PUT', label: 'PUT' },
      { value: 'PATCH', label: 'PATCH' },
      { value: 'DELETE', label: 'DELETE' },
    ]},
    { key: 'headers', label: 'Headers', type: 'json' },
    { key: 'auth', label: 'Autenticação', type: 'secret' },
  ],
};

const integrationWebhookOut: BlockSchema = {
  kind: 'integration.webhook_out',
  category: 'integration',
  label: 'Webhook de saída',
  description: 'Encaminha dados para um endpoint externo.',
  version: '1.0.0',
  tags: ['callback', 'forward'],
  inputs: [{ id: 'payload', label: 'Payload', dataType: 'object', required: true }],
  outputs: [{ id: 'result', label: 'Resultado', dataType: 'object' }],
  configFields: [
    { key: 'url', label: 'URL', type: 'url', required: true },
    { key: 'secret', label: 'Segredo', type: 'secret' },
  ],
};

const integrationDatabase: BlockSchema = {
  kind: 'integration.database',
  category: 'integration',
  label: 'Banco de dados',
  description: 'Consulta ou grava dados em um banco.',
  version: '1.0.0',
  tags: ['sql', 'persist'],
  inputs: [{ id: 'params', label: 'Parâmetros', dataType: 'object' }],
  outputs: [{ id: 'rows', label: 'Registros', dataType: 'array' }],
  configFields: [
    { key: 'operation', label: 'Operação', type: 'select', required: true, options: [
      { value: 'select', label: 'Consultar' },
      { value: 'insert', label: 'Inserir' },
      { value: 'update', label: 'Atualizar' },
      { value: 'delete', label: 'Excluir' },
    ]},
    { key: 'query', label: 'Consulta', type: 'text', required: true },
    { key: 'paramOrder', label: 'Ordem de parâmetros', type: 'json', description: 'Lista de chaves que define a ordem dos valores para $1, $2, etc.' },
    { key: 'connection', label: 'Conexão', type: 'secret', required: true },
  ],
};

const integrationPayment: BlockSchema = {
  kind: 'integration.payment',
  category: 'integration',
  label: 'Pagamento',
  description: 'Cria um checkout de pagamento com Mercado Pago.',
  version: '1.0.0',
  tags: ['payment', 'checkout'],
  inputs: [{ id: 'order', label: 'Pedido', dataType: 'object' }],
  outputs: [{ id: 'checkoutUrl', label: 'Link de checkout', dataType: 'string' }],
  configFields: [
    { key: 'currency', label: 'Moeda', type: 'string', required: true, default: 'BRL' },
    { key: 'description', label: 'Descrição', type: 'text', required: true },
  ],
};

const integrationStorage: BlockSchema = {
  kind: 'integration.storage',
  category: 'integration',
  label: 'Armazenamento',
  description: 'Lê ou grava arquivos e objetos.',
  version: '1.0.0',
  tags: ['file', 'bucket'],
  inputs: [{ id: 'content', label: 'Conteúdo', dataType: 'any' }],
  outputs: [{ id: 'artifact', label: 'Artefato', dataType: 'object' }],
  configFields: [
    { key: 'provider', label: 'Provedor', type: 'select', options: [
      { value: 'local', label: 'Local' },
      { value: 's3', label: 'S3' },
      { value: 'gcs', label: 'GCS' },
    ]},
    { key: 'path', label: 'Caminho', type: 'string', required: true },
    { key: 'action', label: 'Ação', type: 'select', required: true, options: [
      { value: 'read', label: 'Ler' },
      { value: 'write', label: 'Gravar' },
    ]},
  ],
};

const flowDelay: BlockSchema = {
  kind: 'flow.delay',
  category: 'flow',
  label: 'Aguardar',
  description: 'Pausa o fluxo por um intervalo de tempo.',
  version: '1.0.0',
  tags: ['sleep', 'timer'],
  inputs: [{ id: 'input', label: 'Entrada', dataType: 'any' }],
  outputs: [{ id: 'output', label: 'Saída', dataType: 'any' }],
  configFields: [
    { key: 'duration', label: 'Duração', type: 'duration', required: true },
  ],
};

const flowWaitUntil: BlockSchema = {
  kind: 'flow.wait_until',
  category: 'flow',
  label: 'Aguardar até',
  description: 'Continua somente quando uma condição ou horário for atingido.',
  version: '1.0.0',
  tags: ['pause', 'schedule'],
  inputs: [{ id: 'input', label: 'Entrada', dataType: 'any' }],
  outputs: [{ id: 'output', label: 'Saída', dataType: 'any' }],
  configFields: [
    { key: 'until', label: 'Até', type: 'string', required: true },
    { key: 'timezone', label: 'Fuso horário', type: 'string', default: 'America/Sao_Paulo' },
  ],
};

const flowParallel: BlockSchema = {
  kind: 'flow.parallel',
  category: 'flow',
  label: 'Paralelo',
  description: 'Executa ramos simultaneamente e aguarda conclusão.',
  version: '1.0.0',
  tags: ['fork', 'join'],
  inputs: [{ id: 'input', label: 'Entrada', dataType: 'any', required: true }],
  outputs: [
    { id: 'branch_a', label: 'Ramo A', dataType: 'any' },
    { id: 'branch_b', label: 'Ramo B', dataType: 'any' },
    { id: 'joined', label: 'Consolidado', dataType: 'array' },
  ],
  configFields: [
    { key: 'waitForAll', label: 'Aguardar todos', type: 'boolean', default: true },
  ],
};

const flowEnd: BlockSchema = {
  kind: 'flow.end',
  category: 'flow',
  label: 'Encerrar',
  description: 'Finaliza a automação com status e mensagem.',
  version: '1.0.0',
  tags: ['stop', 'finish'],
  inputs: [{ id: 'result', label: 'Resultado', dataType: 'any' }],
  outputs: [],
  configFields: [
    { key: 'status', label: 'Status', type: 'select', default: 'success', options: [
      { value: 'success', label: 'Sucesso' },
      { value: 'error', label: 'Erro' },
      { value: 'cancelled', label: 'Cancelado' },
    ]},
    { key: 'message', label: 'Mensagem', type: 'text' },
  ],
};

const utilityLog: BlockSchema = {
  kind: 'utility.log',
  category: 'utility',
  label: 'Registrar log',
  description: 'Grava informações para auditoria ou depuração.',
  version: '1.0.0',
  tags: ['debug', 'audit'],
  inputs: [{ id: 'data', label: 'Dados', dataType: 'any' }],
  outputs: [{ id: 'passThrough', label: 'Repasse', dataType: 'any' }],
  configFields: [
    { key: 'level', label: 'Nível', type: 'select', default: 'info', options: [
      { value: 'debug', label: 'Debug' },
      { value: 'info', label: 'Info' },
      { value: 'warn', label: 'Aviso' },
      { value: 'error', label: 'Erro' },
    ]},
    { key: 'message', label: 'Mensagem', type: 'string' },
  ],
};

const utilityNoop: BlockSchema = {
  kind: 'utility.noop',
  category: 'utility',
  label: 'Sem operação',
  description: 'Bloco neutro que passa dados adiante sem modificação.',
  version: '1.0.0',
  tags: ['placeholder', 'pass-through'],
  inputs: [{ id: 'input', label: 'Entrada', dataType: 'any' }],
  outputs: [{ id: 'output', label: 'Saída', dataType: 'any' }],
  configFields: [],
};

const utilityErrorHandler: BlockSchema = {
  kind: 'utility.error_handler',
  category: 'utility',
  label: 'Captura de erro',
  description: 'Intercepta e trata erros de blocos anteriores.',
  version: '1.0.0',
  tags: ['catch', 'exception'],
  inputs: [{ id: 'error', label: 'Erro', dataType: 'object' }],
  outputs: [
    { id: 'handled', label: 'Tratado', dataType: 'any' },
    { id: 'unhandled', label: 'Não tratado', dataType: 'object' },
  ],
  configFields: [
    { key: 'strategy', label: 'Estratégia', type: 'select', default: 'fallback', options: [
      { value: 'fallback', label: 'Valor padrão' },
      { value: 'retry', label: 'Tentar novamente' },
      { value: 'skip', label: 'Pular' },
      { value: 'terminate', label: 'Encerrar' },
    ]},
    { key: 'fallbackValue', label: 'Valor padrão', type: 'json' },
    { key: 'retries', label: 'Tentativas', type: 'number', default: 3 },
  ],
};

// Catálogo consolidado
export const BLOCK_SCHEMAS: BlockSchema[] = [
  // Triggers
  triggerWebhook,
  triggerSchedule,
  triggerMessage,
  triggerManual,
  // Logic
  logicCondition,
  logicBranch,
  logicSwitch,
  logicLoop,
  // Data
  dataTransform,
  dataFilter,
  dataMap,
  dataMerge,
  dataSetVariable,
  // AI
  aiAgent,
  aiPrompt,
  aiClassify,
  aiExtract,
  // Communication
  communicationSendMessage,
  communicationNotify,
  communicationReply,
  // Integration
  integrationHttpRequest,
  integrationWebhookOut,
  integrationDatabase,
  integrationPayment,
  integrationStorage,
  // Flow
  flowDelay,
  flowWaitUntil,
  flowParallel,
  flowEnd,
  // Utility
  utilityLog,
  utilityNoop,
  utilityErrorHandler,
];

export const BLOCK_CATALOG: BlockCatalog = {
  version: '1.0.0',
  blocks: BLOCK_SCHEMAS,
};

export const BLOCK_CATALOG_INDEX: BlockCatalogIndex = BLOCK_SCHEMAS.reduce(
  (index, schema) => {
    index[schema.kind] = schema;
    return index;
  },
  {} as BlockCatalogIndex,
);
