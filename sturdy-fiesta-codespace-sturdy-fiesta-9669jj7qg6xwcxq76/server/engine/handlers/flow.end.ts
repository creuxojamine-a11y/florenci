import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleFlowEnd(block: BlockInstance, context: ExecutionContext): Promise<void> {
  setValue(context, block.id, 'result', {
    status: String(block.config.status || 'success'),
    message: String(block.config.message || 'Fluxo concluído.'),
  });
}
