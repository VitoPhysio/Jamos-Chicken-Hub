import type { Product } from "./catalog.functions";
import { formatUGX } from "./pricing";

export function priceLabel(p: Pick<Product, "sale_type" | "price" | "unit_label">) {
  return p.sale_type === "weight" ? `${formatUGX(p.price)} / kg` : `${formatUGX(p.price)} / ${p.unit_label}`;
}
export function weightLabel(g: number) {
  return g >= 1000 ? `${g / 1000}kg` : `${g}g`;
}
export function inStock(p: Pick<Product, "stock_quantity" | "min_quantity">) {
  return p.stock_quantity >= p.min_quantity;
}
