import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleCommunicationSendMessage(block: BlockInstance, context: ExecutionContext, inputs: Record<string, unknown>): Promise<void> {
  setValue(context, block.id, 'delivery', {
    status: 'sent',
    channel: String(block.config.channel || 'unknown'),
    destination: String(block.config.destination || 'unknown'),
    message: inputs.payload ?? block.config.message ?? '',
  });
}
