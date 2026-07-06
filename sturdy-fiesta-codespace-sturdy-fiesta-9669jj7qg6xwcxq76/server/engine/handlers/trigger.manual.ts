import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleTriggerManual(
  block: BlockInstance,
  context: ExecutionContext
): Promise<void> {
  const payload = block.config.samplePayload;
  setValue(context, block.id, 'input', payload);
}
