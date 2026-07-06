import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleCommunicationNotify(block: BlockInstance, context: ExecutionContext, inputs: Record<string, unknown>): Promise<void> {
  setValue(context, block.id, 'ack', {
    status: 'notified',
    destination: String(block.config.destination || 'unknown'),
    title: String(block.config.title || 'Notification'),
    body: String(block.config.body || ''),
    event: inputs.event ?? null,
  });
}
