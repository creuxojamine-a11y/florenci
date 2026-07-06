import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';

import { handleTriggerMessage } from './trigger.message';
import { handleTriggerManual } from './trigger.manual';
import { handleTriggerSchedule } from './trigger.schedule';
import { handleAIClassify } from './ai.classify';
import { handleAIAgent } from './ai.agent';
import { handleDataTransform } from './data.transform';
import { handleIntegrationDatabase } from './integration.database';
import { handleIntegrationPayment } from './integration.payment';
import { handleIntegrationHttpRequest } from './integration.http_request';
import { handleCommunicationSendMessage } from './communication.send_message';
import { handleCommunicationNotify } from './communication.notify';
import { handleFlowEnd } from './flow.end';

export type BlockHandler = (
  block: BlockInstance,
  context: ExecutionContext,
  inputs: Record<string, unknown>
) => Promise<void>;

export const HANDLERS: Record<string, BlockHandler> = {
  'trigger.message': handleTriggerMessage,
  'trigger.manual': handleTriggerManual,
  'trigger.schedule': handleTriggerSchedule,
  'ai.classify': handleAIClassify,
  'ai.agent': handleAIAgent,
  'data.transform': handleDataTransform,
  'integration.database': handleIntegrationDatabase,
  'integration.payment': handleIntegrationPayment,
  'integration.http_request': handleIntegrationHttpRequest,
  'communication.send_message': handleCommunicationSendMessage,
  'communication.notify': handleCommunicationNotify,
  'flow.end': handleFlowEnd,
};

export async function handleNotImplemented(
  block: BlockInstance,
  context: ExecutionContext,
  inputs: Record<string, unknown>
): Promise<void> {
  throw new Error(`Handler not implemented for block kind: ${block.kind} (block ${block.id})`);
}
