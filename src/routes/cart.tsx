import { createFileRoute, Link, useHydrated } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { cartQuery } from '../features/ordering/queries';
import { setCartItem, deleteCartItem } from '../features/ordering/ordering.functions';
import { formatUGX, lineTotal } from '../features/catalog/pricing';
import { priceLabel, weightLabel } from '../features/catalog/format';
import { actionClass, Failure, pageClass, pageHead } from '../features/ordering/ui';
export const Route = createFileRoute('/cart')({
  loader: ({ context }) => context.queryClient.ensureQueryData(cartQuery()),
  head: () => pageHead('Your Cart', 'Review your chicken, quantities and subtotal before checkout.'),
  component: Cart,
  errorComponent: () => <p className={pageClass}>Your cart could not load. Please refresh.</p>,
  notFoundComponent: () => <p className={pageClass}>Cart not found.</p>,
});
function Cart() {
  const { data: items } = useSuspenseQuery(cartQuery());
  const hydrated = useHydrated();
  const qc = useQueryClient();
  const update = useServerFn(setCartItem); const remove = useServerFn(deleteCartItem);
  const saved = () => qc.invalidateQueries({ queryKey: ['cart'] });
  const updateMutation = useMutation({ mutationFn: update, onSuccess: saved });
  const removeMutation = useMutation({ mutationFn: remove, onSuccess: saved });
  const busy = updateMutation.isPending || removeMutation.isPending;
  const subtotal = items.reduce((sum, i) => sum + lineTotal(i.product.sale_type, i.product.price, i.quantity), 0);
  return <section className={pageClass}>
    <p className="text-sm font-bold uppercase tracking-widest text-accent">Chicken your way</p>
    <h1 className="mt-2 font-display text-4xl font-bold text-primary">Your Cart</h1>
    {!items.length ? <div className="mt-8 rounded-2xl bg-secondary p-8 text-center"><h2 className="font-display text-2xl text-primary">Your cart is waiting for something delicious.</h2><p className="my-4 text-muted-foreground">Choose your chicken and the quantity that suits you.</p><Link to="/shop" className={actionClass}>Shop chicken</Link></div> : <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">{items.map(({ product: p, quantity }) => <article key={p.id} aria-label={p.name} className="rounded-xl border border-border p-5">
        <div className="flex gap-4"><div className="min-w-0 flex-1"><Link to="/shop/$slug" params={{ slug: p.slug }} className="font-display text-xl font-semibold text-primary">{p.name}</Link><p className="mt-1 text-sm text-muted-foreground">{priceLabel(p)}</p><p className="mt-1 font-bold">{p.sale_type === 'weight' ? weightLabel(quantity) : `${quantity} ${p.unit_label}`}</p>{(!p.is_active || quantity > p.stock_quantity) && <p className="text-sm text-destructive">Not currently available in this quantity. Adjust or remove it.</p>}</div><p className="shrink-0 font-bold text-primary">{formatUGX(lineTotal(p.sale_type, p.price, quantity))}</p></div>
        <div className="mt-4 flex flex-wrap items-center gap-3"><button aria-label={`Decrease ${p.name}`} disabled={!hydrated || busy || quantity <= p.min_quantity} onClick={() => updateMutation.mutate({ data: { productId: p.id, quantity: quantity - p.quantity_step } })} className="h-9 w-9 rounded-full border border-border disabled:opacity-40">−</button><span className="text-sm">{p.sale_type === 'weight' ? `${p.quantity_step}g steps` : `${p.quantity_step} ${p.unit_label} steps`}</span><button aria-label={`Increase ${p.name}`} disabled={!hydrated || busy} onClick={() => updateMutation.mutate({ data: { productId: p.id, quantity: quantity + p.quantity_step } })} className="h-9 w-9 rounded-full border border-border disabled:opacity-40">+</button><button disabled={busy} onClick={() => removeMutation.mutate({ data: { productId: p.id } })} className="ml-auto text-sm font-semibold text-destructive">Remove {p.name}</button></div>
      </article>)}<Link to="/shop" className="inline-block font-semibold text-accent">← Continue shopping</Link>{(updateMutation.error || removeMutation.error) && <Failure error={updateMutation.error ?? removeMutation.error} />}</div>
      <aside className="h-fit rounded-2xl bg-secondary p-6"><h2 className="font-display text-2xl font-semibold text-primary">Order summary</h2><div className="my-5 flex justify-between"><span>Subtotal</span><strong>{formatUGX(subtotal)}</strong></div><p className="mb-5 text-sm text-muted-foreground">Collection has no delivery fee. Delivery fees are confirmed by staff; they are not included here.</p><Link to="/checkout" className={`${actionClass} w-full`}>Proceed to checkout</Link><p className="mt-4 text-xs text-muted-foreground">No payment is taken online. All orders are subject to stock and business confirmation.</p></aside>
    </div>}
  </section>;
}
