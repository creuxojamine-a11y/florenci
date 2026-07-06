import type { BlockInstance } from '../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleIntegrationDatabase(block: BlockInstance, context: ExecutionContext): Promise<void> {
  const query = String(block.config.query || '');
  setValue(context, 'dbResult', { query, rows: [] });
}
