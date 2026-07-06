export interface MercadoPagoPreferenceInput {
  orderId: string;
  amount: number;
  currency: string;
  description: string;
  customerName?: string;
  customerEmail?: string;
}

export async function createMercadoPagoCheckoutLink(input: MercadoPagoPreferenceInput): Promise<string> {
  const token = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!token) {
    throw new Error('MERCADO_PAGO_ACCESS_TOKEN is not defined');
  }

  const body = {
    items: [
      {
        id: String(input.orderId),
        title: input.description,
        quantity: 1,
        unit_price: input.amount,
        currency_id: input.currency,
      },
    ],
    payer: {
      name: input.customerName || 'Cliente',
      email: input.customerEmail || 'cliente@example.com',
    },
    back_urls: {
      success: 'https://www.mercadopago.com.br',
      failure: 'https://www.mercadopago.com.br',
      pending: 'https://www.mercadopago.com.br',
    },
    auto_return: 'approved',
  };

  const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const payload = await response.text();
    throw new Error(`Mercado Pago error: ${response.status} ${response.statusText} - ${payload}`);
  }

  const json = await response.json();
  return String(json.sandbox_init_point || json.init_point || json.preference?.init_point);
}
