import type { BlockInstance } from '../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue, getValue } from '../context';

export async function handleCommunicationSendMessage(block: BlockInstance, context: ExecutionContext): Promise<void> {
  const payload = getValue<unknown>(context, 'response');
  setValue(context, 'delivery', { status: 'sent', channel: String(block.config.channel || 'unknown'), payload });
}
