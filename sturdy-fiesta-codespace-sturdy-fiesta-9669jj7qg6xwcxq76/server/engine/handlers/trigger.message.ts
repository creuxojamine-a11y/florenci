import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleTriggerMessage(block: BlockInstance, context: ExecutionContext): Promise<void> {
  const message = String(block.config.message || block.config.text || 'Mensagem recebida');
  setValue(context, block.id, 'message', message);
}
