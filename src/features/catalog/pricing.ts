// Shared pricing rules for every product sale type (weight, whole unit, package).
export type SaleType = "weight" | "unit" | "package";

/** Price in UGX. For weight products `quantity` is grams; otherwise it is a count. */
export function lineTotal(saleType: SaleType, unitPrice: number, quantity: number): number {
  if (quantity <= 0 || unitPrice < 0) return 0;
  if (saleType === "weight") return Math.round((quantity / 1000) * unitPrice);
  return Math.round(unitPrice * quantity);
}

export function formatUGX(amount: number): string {
  return `UGX ${amount.toLocaleString("en-UG")}`;
}
