import type { BlockInstance } from '../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue, getValue } from '../context';

export async function handleCommunicationNotify(block: BlockInstance, context: ExecutionContext): Promise<void> {
  const event = getValue<unknown>(context, 'response') ?? getValue<unknown>(context, 'dbResult');
  setValue(context, 'ack', { status: 'notified', destination: String(block.config.destination || 'unknown'), title: String(block.config.title || 'Notification'), body: String(block.config.body || ''), event });
}
