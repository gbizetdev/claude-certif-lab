export interface Order {
  id: string;
  total: number;
  deliveredAt: string | null;
}

/** Une commande est retournable pendant 30 jours après livraison. */
export function isReturnable(order: Order, today: Date): boolean {
  if (!order.deliveredAt) return false;
  const days = (today.getTime() - new Date(order.deliveredAt).getTime()) / 86_400_000;
  return days < 30;
}

/** Montant remboursable : le total, plafonné à 500 € sans validation humaine. */
export function refundable(order: Order): { amount: number; needsApproval: boolean } {
  return { amount: order.total, needsApproval: order.total > 500 };
}
