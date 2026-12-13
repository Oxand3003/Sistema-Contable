/**
 * Puerto de pasarela de pagos. Fase 1 usa "manual" (cobro por transferencia/Yape
 * y activación desde el panel). Para cobrar con tarjeta se implementa este mismo
 * contrato con Culqi, Mercado Pago o Stripe, sin tocar el resto del sistema.
 */
export interface PaymentGateway {
  readonly id: string;
  /** Devuelve una URL de pago o null si el cambio se aplica sin pasarela. */
  startCheckout(input: { accountId: string; planCode: string; email: string }): Promise<{ checkoutUrl: string | null }>;
}

export const manualGateway: PaymentGateway = {
  id: "manual",
  async startCheckout() {
    return { checkoutUrl: null };
  },
};

export function getGateway(): PaymentGateway {
  // Punto de extensión: elegir según process.env.PAYMENT_PROVIDER.
  return manualGateway;
}
