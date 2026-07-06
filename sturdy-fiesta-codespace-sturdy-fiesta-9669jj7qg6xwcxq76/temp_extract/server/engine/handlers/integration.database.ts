import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';
import { query as dbQuery } from '../../services/db';

function buildQueryParams(block: BlockInstance, inputs: Record<string, unknown>): unknown[] {
  const rawParams = inputs.params;
  const paramOrder = block.config.paramOrder;

  if (rawParams !== undefined) {
    if (Array.isArray(rawParams)) return rawParams;
    if (rawParams && typeof rawParams === 'object') {
      const paramsObject = rawParams as Record<string, unknown>;
      if (Array.isArray(paramOrder)) {
        return paramOrder.map((key) => paramsObject[key]);
      }
      return Object.values(paramsObject);
    }
    return [rawParams];
  }

  if (Array.isArray(paramOrder)) {
    return paramOrder.map((key) => (inputs as Record<string, unknown>)[key]);
  }

  if (Object.keys(inputs).length > 0) {
    return Object.values(inputs);
  }

  return [];
}

export async function handleIntegrationDatabase(block: BlockInstance, context: ExecutionContext, inputs: Record<string, unknown>): Promise<void> {
  const sql = String(block.config.query || '').trim();
  if (!sql) {
    throw new Error(`Database block ${block.id} requires a SQL query in config.query`);
  }

  const params = buildQueryParams(block, inputs);
  const result = await dbQuery(sql, params);

  setValue(context, block.id, 'rows', result.rows);
  setValue(context, block.id, 'rowCount', result.rowCount);
  setValue(context, block.id, 'result', {
    rows: result.rows,
    rowCount: result.rowCount,
    fields: result.fields.map((field) => field.name),
  });
}
