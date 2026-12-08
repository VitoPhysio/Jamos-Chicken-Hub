import { Link } from "@tanstack/react-router";
import type { Product } from "./catalog.functions";
import { inStock, priceLabel } from "./format";
import { productImages } from './illustrations';

export function ProductCard({ p }: { p: Product }) {
  const available = inStock(p);
  const image = productImages(p)[0];
  return (
    <Link to="/shop/$slug" params={{ slug: p.slug }} className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:border-accent">
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        {image && <img src={image} alt={p.name} loading="lazy" width={800} height={600} className="h-full w-full object-contain transition group-hover:scale-105" />}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{p.categories?.name} · {p.chicken_type}</p>
        <h3 className="mt-1 font-display text-lg font-semibold text-primary">{p.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.short_description}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-bold text-accent">{priceLabel(p)}</span>
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${available ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}>{available ? "In stock" : "Sold out"}</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{p.storage_condition}</p>
      </div>
    </Link>
  );
}
