/**
 * Tipos base da estrutura de blocos reutilizáveis para automações.
 * Apenas definições de dados — sem lógica de execução.
 */

export type BlockCategory =
  | 'trigger'
  | 'logic'
  | 'data'
  | 'ai'
  | 'communication'
  | 'integration'
  | 'flow'
  | 'utility';

export type BlockKind =
  | 'trigger.webhook'
  | 'trigger.schedule'
  | 'trigger.message'
  | 'trigger.manual'
  | 'logic.condition'
  | 'logic.branch'
  | 'logic.switch'
  | 'logic.loop'
  | 'data.transform'
  | 'data.filter'
  | 'data.map'
  | 'data.merge'
  | 'data.set_variable'
  | 'ai.agent'
  | 'ai.prompt'
  | 'ai.classify'
  | 'ai.extract'
  | 'communication.send_message'
  | 'communication.notify'
  | 'communication.reply'
  | 'integration.http_request'
  | 'integration.webhook_out'
  | 'integration.database'
  | 'integration.payment'
  | 'integration.storage'
  | 'flow.delay'
  | 'flow.wait_until'
  | 'flow.parallel'
  | 'flow.end'
  | 'utility.log'
  | 'utility.noop'
  | 'utility.error_handler';

export type PortDataType =
  | 'any'
  | 'string'
  | 'number'
  | 'boolean'
  | 'object'
  | 'array'
  | 'message'
  | 'event';

export type ConfigFieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'text'
  | 'json'
  | 'secret'
  | 'select'
  | 'multiselect'
  | 'duration'
  | 'cron'
  | 'channel'
  | 'url'
  | 'email'
  | 'variable';

export interface SelectOption {
  value: string;
  label: string;
}

export interface ConfigFieldSchema {
  key: string;
  label: string;
  type: ConfigFieldType;
  required?: boolean;
  default?: unknown;
  placeholder?: string;
  description?: string;
  options?: SelectOption[];
  group?: string;
}

export interface PortSchema {
  id: string;
  label: string;
  dataType: PortDataType;
  required?: boolean;
  multiple?: boolean;
  description?: string;
}

export interface BlockSchema {
  kind: BlockKind;
  category: BlockCategory;
  label: string;
  description: string;
  version: string;
  icon?: string;
  tags?: string[];
  inputs: PortSchema[];
  outputs: PortSchema[];
  configFields: ConfigFieldSchema[];
}

export interface BlockInstance {
  id: string;
  kind: BlockKind;
  label: string;
  enabled: boolean;
  config: Record<string, unknown>;
  position?: BlockPosition;
  notes?: string;
}

export interface BlockPosition {
  x: number;
  y: number;
}

export interface BlockConnection {
  id: string;
  fromBlockId: string;
  fromPortId: string;
  toBlockId: string;
  toPortId: string;
}

export interface FlowVariable {
  key: string;
  label: string;
  type: PortDataType;
  default?: unknown;
  description?: string;
}

export interface AutomationFlow {
  id: string;
  name: string;
  description?: string;
  version: string;
  blocks: BlockInstance[];
  connections: BlockConnection[];
  variables: FlowVariable[];
  metadata?: Record<string, unknown>;
}

export interface BlockCatalog {
  version: string;
  blocks: BlockSchema[];
}

export type BlockCatalogIndex = Record<BlockKind, BlockSchema>;
