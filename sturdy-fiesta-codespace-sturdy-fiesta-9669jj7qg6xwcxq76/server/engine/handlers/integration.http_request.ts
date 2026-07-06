import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleIntegrationHttpRequest(block: BlockInstance, context: ExecutionContext, inputs: Record<string, unknown>): Promise<void> {
  const url = String(block.config.url || '');
  setValue(context, block.id, 'response', { url, status: 200, body: { message: 'Simulated HTTP response', inputs } });
}
