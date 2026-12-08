import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { addCartItem } from "../../features/ordering/ordering.functions";
import { validateQuantity } from "../../features/ordering/rules";
import { Failure } from "../../features/ordering/ui";
import { useState } from "react";
import { productQuery } from "../../features/catalog/queries";
import { formatUGX, lineTotal } from "../../features/catalog/pricing";
import { inStock, priceLabel, weightLabel } from "../../features/catalog/format";
import { productImages } from '../../features/catalog/illustrations';

export const Route = createFileRoute("/shop/$slug")({
  validateSearch: (search: Record<string, unknown>): { quantity?: number } => ({
    ...(typeof search["quantity"] === "number" && Number.isFinite(search["quantity"]) && search["quantity"] > 0 ? { quantity: search["quantity"] } : {}),
  }),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productQuery(params.slug)),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} | Jamos Chicken Hub` },
          { name: "description", content: loaderData.short_description ?? loaderData.name },
          { property: "og:title", content: loaderData.name },
          { property: "og:description", content: loaderData.short_description ?? loaderData.name },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
          ...(productImages(loaderData)[0]?.startsWith('https://') ? [{ property: "og:image", content: productImages(loaderData)[0] }, { name: "twitter:image", content: productImages(loaderData)[0] }] : []),
        ]
      : [{ title: "Product | Jamos Chicken Hub" }, { name: "robots", content: "noindex" }],
  }),
  component: ProductPage,
  errorComponent: () => <p className="p-10 text-center">This product couldn't load. Please refresh.</p>,
  notFoundComponent: () => (
    <div className="p-10 text-center"><p>Product not found.</p><Link to="/shop" className="font-semibold text-accent">Back to shop</Link></div>
  ),
});

function ProductPage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const { data: p } = useSuspenseQuery(productQuery(slug));
  const queryClient = useQueryClient();
  const add = useServerFn(addCartItem);
  const mutation = useMutation({ mutationFn: add, onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }) });
  const [validationError, setValidationError] = useState<Error | null>(null);
  const isWeight = p.sale_type === "weight";
  const [qty, setQty] = useState<number>(search.quantity ?? (isWeight ? (p.weight_options[0] ?? p.min_quantity) : p.min_quantity));
  const [img, setImg] = useState(0);
  const total = lineTotal(p.sale_type, p.price, qty);
  const available = inStock(p);
  const images = productImages(p);
  const details: [string, string | null][] = [["Chicken type", p.chicken_type], ["Preparation", p.preparation_info], ["Storage", p.storage_condition], ["Minimum order", isWeight ? weightLabel(p.min_quantity) : `${p.min_quantity} ${p.unit_label}`]];

  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2">
      <div>
        <div className="aspect-[4/3] overflow-hidden rounded-xl bg-muted">
          {images[img] && <img src={images[img]} alt={p.name} fetchPriority="high" width={800} height={600} className="h-full w-full object-contain" />}
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2">{images.map((src, i) => <button key={src} onClick={() => setImg(i)} className={`h-16 w-20 overflow-hidden rounded-md border-2 ${i === img ? "border-accent" : "border-transparent"}`}><img src={src} alt="" className="h-full w-full object-contain" /></button>)}</div>
        )}
      </div>
      <div>
        <Link to="/shop" search={p.categories ? { category: p.categories.slug } : {}} className="text-sm font-semibold text-accent">← {p.categories?.name}</Link>
        <h1 className="mt-2 font-display text-3xl font-bold text-primary">{p.name}</h1>
        <p className="mt-2 text-xl font-bold text-accent">{priceLabel(p)}</p>
        <p className="mt-4 text-muted-foreground">{p.description}</p>
        <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
          {details.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
        </dl>
        <div className="mt-6">
          <p className="text-sm font-semibold">{isWeight ? "Choose weight" : "Quantity"}</p>
          {isWeight ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {p.weight_options.map((g) => <button key={g} onClick={() => setQty(g)} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${qty === g ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{weightLabel(g)}</button>)}
              {p.allow_custom_weight && (
                <label className="flex items-center gap-2 text-sm">Custom (g)
                  <input type="number" min={p.min_quantity} step={p.quantity_step} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-24 rounded-md border border-input bg-background px-2 py-1" />
                </label>
              )}
            </div>
          ) : (
            <div className="mt-2 flex items-center gap-3">
              <button aria-label="Decrease" onClick={() => setQty(Math.max(p.min_quantity, qty - p.quantity_step))} className="h-9 w-9 rounded-full border border-border font-bold">−</button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button aria-label="Increase" onClick={() => setQty(qty + p.quantity_step)} className="h-9 w-9 rounded-full border border-border font-bold">+</button>
            </div>
          )}
        </div>
        <div className="mt-6 flex items-center justify-between rounded-xl bg-secondary p-4">
          <span className="text-sm">Total{isWeight ? ` for ${weightLabel(qty)}` : ""}</span>
          <span data-testid="total" className="text-2xl font-bold text-primary">{formatUGX(total)}</span>
        </div>
        <button disabled={!available || mutation.isPending} onClick={() => { try { validateQuantity(p, qty); setValidationError(null); mutation.mutate({ data: { productId: p.id, quantity: qty } }); } catch (e) { setValidationError(e instanceof Error ? e : new Error("Choose a valid quantity")); } }} className="mt-4 w-full rounded-full bg-accent py-3 font-bold text-accent-foreground disabled:opacity-50">
          {mutation.isPending ? "Adding…" : available ? "Add to cart" : "Sold out"}
        </button>
        {(mutation.error || validationError) && <Failure error={validationError ?? mutation.error} />}
        {mutation.isSuccess && <p role="status" className="mt-3 font-semibold text-primary">Added to your cart. <Link to="/cart" className="underline">View cart</Link></p>}
      </div>
    </section>
  );
}
