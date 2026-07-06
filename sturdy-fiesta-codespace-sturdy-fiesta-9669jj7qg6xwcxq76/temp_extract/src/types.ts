export type Provider = 'gemini' | 'openai' | 'anthropic';

export interface AIConfig {
  provider: Provider;
  apiKey: string;
  useRealAI: boolean;
  model: string;
  temperature: number;
}

export interface TriggerNode {
  id: string;
  type: 'trigger';
  label: string;
  description: string;
  variables: string[];
}

export interface AgentNode {
  id: string;
  type: 'agent';
  label: string;
  role: string;
  prompt: string;
  temperature: number;
}

export interface ActionNode {
  id: string;
  type: 'action';
  label: string;
  channel: string;
  message: string;
}

export type WorkflowNode = TriggerNode | AgentNode | ActionNode;

export interface WorkflowState {
  id: string;
  title: string;
  nodes: WorkflowNode[];
  aiConfig: AIConfig;
}

export interface ExecutionRecord {
  id: string;
  workflowTitle: string;
  startedAt: string;
  durationMs: number;
  status: 'success' | 'error';
  output: string;
}

export interface PlaygroundData {
  customerName: string;
  abandonedItems: string;
  channel: string;
  context: string;
}
