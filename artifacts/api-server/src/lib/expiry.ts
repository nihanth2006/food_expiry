export type Priority = "safe" | "warning" | "critical" | "expired";

export function getDaysRemaining(expiryDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diffMs = expiry.getTime() - today.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function getPriority(daysRemaining: number): Priority {
  if (daysRemaining < 0) return "expired";
  if (daysRemaining <= 7) return "critical";
  if (daysRemaining <= 30) return "warning";
  return "safe";
}

export function enrichItem(item: {
  id: number;
  name: string;
  category: string;
  brand: string | null;
  batchNumber: string | null;
  quantity: number;
  price: string;
  purchaseDate: string | null;
  manufactureDate: string | null;
  expiryDate: string;
  storageLocation: string | null;
  supplierName: string | null;
  barcodeValue: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  const daysRemaining = getDaysRemaining(item.expiryDate);
  const priority = getPriority(daysRemaining);
  const price = parseFloat(item.price);
  return {
    ...item,
    price,
    totalValue: price * item.quantity,
    daysRemaining,
    priority,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}
