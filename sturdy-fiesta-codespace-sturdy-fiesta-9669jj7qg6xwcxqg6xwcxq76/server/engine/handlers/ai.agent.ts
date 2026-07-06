import type { BlockInstance } from '../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { getValue, setValue } from '../context';

export async function handleAIAgent(block: BlockInstance, context: ExecutionContext): Promise<void> {
  const contextText = getValue<string>(context, 'label') || '';
  const prompt = String(block.config.prompt || 'Processar informação.');
  const response = `Processed (${contextText}): ${prompt}`;
  setValue(context, 'response', response);
}
