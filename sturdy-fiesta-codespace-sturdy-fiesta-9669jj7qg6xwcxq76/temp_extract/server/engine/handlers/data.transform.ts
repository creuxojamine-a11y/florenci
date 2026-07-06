import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';

export async function handleDataTransform(block: BlockInstance, context: ExecutionContext, inputs: Record<string, unknown>): Promise<void> {
  const input = inputs.input ?? inputs.value ?? {};
  setValue(context, block.id, 'output', input);
}
