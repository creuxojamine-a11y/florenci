import type { AutomationFlow, BlockConnection, BlockInstance } from '../../atualizado/src/blocks/types';
import type { ExecutionContext } from './context';
import { createExecutionContext, getValue } from './context';
import { HANDLERS, handleNotImplemented } from './handlers';

export interface ExecutionResult {
  context: ExecutionContext;
  executedBlocks: string[];
}

function buildConnectionMap(connections: BlockConnection[]) {
  const toMap: Record<string, { block: string; port: string }[]> = {};
  const fromMap: Record<string, { block: string; port: string }[]> = {};
  for (const connection of connections) {
    fromMap[connection.fromBlockId] ||= [];
    fromMap[connection.fromBlockId].push({ block: connection.toBlockId, port: connection.toPortId });
    toMap[connection.toBlockId] ||= [];
    toMap[connection.toBlockId].push({ block: connection.fromBlockId, port: connection.fromPortId });
  }
  return { fromMap, toMap };
}

function resolveInputs(block: BlockInstance, toMap: Record<string, { block: string; port: string }[]>, context: ExecutionContext) {
  const inputs: Record<string, unknown> = {};
  const sources = toMap[block.id] ?? [];
  for (const source of sources) {
    const value = getValue(context, source.block, source.port);
    if (value !== undefined) {
      inputs[source.port] = value;
    }
  }
  return inputs;
}

export async function executeFlow(flow: AutomationFlow, initialVariables: Record<string, unknown> = {}): Promise<ExecutionResult> {
  const context = createExecutionContext(initialVariables);
  const { fromMap, toMap } = buildConnectionMap(flow.connections);
  const blockMap = Object.fromEntries(flow.blocks.map((block) => [block.id, block]));
  const executedBlocks: string[] = [];

  const startBlocks = flow.blocks.filter((block) => block.kind.startsWith('trigger.') && block.enabled);

  for (const startBlock of startBlocks) {
    const queue = [startBlock.id];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const blockId = queue.shift() as string;
      if (visited.has(blockId)) continue;
      visited.add(blockId);
      const block = blockMap[blockId];
      if (!block || !block.enabled) continue;

      const handler = HANDLERS[block.kind] ?? handleNotImplemented;
      const inputs = resolveInputs(block, toMap, context);
      await handler(block, context, inputs);
      executedBlocks.push(block.id);

      const nextBlocks = fromMap[block.id] ?? [];
      for (const next of nextBlocks) {
        if (!visited.has(next.block)) queue.push(next.block);
      }
    }
  }

  return { context, executedBlocks };
}
