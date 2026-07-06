import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleTriggerSchedule(block: BlockInstance, context: ExecutionContext): Promise<void> {
  setValue(context, block.id, 'tick', {
    cron: String(block.config.cron || ''),
    timezone: String(block.config.timezone || 'UTC'),
  });
}
