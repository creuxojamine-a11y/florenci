import type { BlockInstance } from '../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleIntegrationHttpRequest(block: BlockInstance, context: ExecutionContext): Promise<void> {
  const url = String(block.config.url || '');
  setValue(context, 'httpResponse', { url, status: 200, body: { message: 'http request simulated' } });
}
