import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';
import { callAI, type AIProvider } from '../../services/ai';

export async function handleAIAgent(block: BlockInstance, context: ExecutionContext, inputs: Record<string, unknown>): Promise<void> {
  const contextText = String(inputs.context || inputs.label || '');
  const promptText = String(block.config.prompt || 'Process the message and generate a response.');
  const prompt = `${promptText}\nContexto: ${contextText}`;
  const provider = String(block.config.provider ?? 'openai') as AIProvider;
  const model = String(block.config.model ?? 'gpt-4.1');
  const apiKey = String(block.config.apiKey ?? '');
  const temperature = Number(block.config.temperature ?? 0.7);
  const useRealAI = block.config.useRealAI !== false && apiKey.trim() !== '';

  if (useRealAI) {
    try {
      const response = await callAI(provider, model, apiKey, prompt, temperature);
      setValue(context, block.id, 'response', response);
      return;
    } catch (error) {
      console.error('AI agent failed, falling back to placeholder response:', error);
    }
  }

  const response = `[${provider}:${model}] ${promptText} (${contextText})`;
  setValue(context, block.id, 'response', response);
}
