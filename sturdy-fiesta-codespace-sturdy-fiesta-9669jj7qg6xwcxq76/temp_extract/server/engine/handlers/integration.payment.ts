import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { setValue } from '../context';
import { createMercadoPagoCheckoutLink } from '../../services/pagamento';

export async function handleIntegrationPayment(
  block: BlockInstance,
  context: ExecutionContext,
  inputs: Record<string, unknown>
): Promise<void> {
  const orderInput = (inputs.order ?? inputs.input) as Record<string, unknown> | undefined;
  const rawOrderId = orderInput?.orderId ?? orderInput?.id ?? block.config.orderId ?? `order-${Date.now()}`;
  const rawAmount = orderInput?.totalAmount ?? orderInput?.amount ?? block.config.amount;
  const amount = Number(rawAmount ?? 0);

  if (!rawOrderId) {
    throw new Error(`Missing orderId for Mercado Pago payment in block ${block.id}`);
  }

  if (Number.isNaN(amount) || amount <= 0) {
    throw new Error(`Invalid payment amount for block ${block.id}: ${rawAmount}`);
  }

  const preference = {
    orderId: String(rawOrderId),
    amount,
    currency: String(block.config.currency ?? 'BRL'),
    description: String(block.config.description ?? `Pedido ${rawOrderId}`),
    customerName: String(orderInput?.customerName ?? 'Cliente'),
    customerEmail: String(orderInput?.customerEmail ?? 'cliente@example.com'),
  };

  const checkoutUrl = await createMercadoPagoCheckoutLink(preference);

  setValue(context, block.id, 'checkoutUrl', checkoutUrl);
  setValue(context, block.id, 'paymentStatus', 'created');
  setValue(context, block.id, 'paymentResult', {
    orderId: preference.orderId,
    amount: preference.amount,
    currency: preference.currency,
    checkoutUrl,
  });
}
