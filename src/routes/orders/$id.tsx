import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { orderQuery } from '../../features/ordering/queries';
import { pageClass, pageHead, Status } from '../../features/ordering/ui';
import { formatUGX } from '../../features/catalog/pricing';
export const Route = createFileRoute('/orders/$id')({
  ssr: false,
  loader: ({ context, params }) => context.queryClient.ensureQueryData(orderQuery(params.id)),
  head: () => pageHead('Order status', 'Review your order request and its current status.'),
  component: Order,
  errorComponent: () => <section className={pageClass}><h1 className="font-display text-3xl text-primary">Order unavailable</h1><p className="mt-3">For privacy, guest receipts open only in the browser used to place the order. Registered customers can sign in to view their own orders.</p><Link to="/account" className="mt-5 inline-block font-bold text-accent">Sign in / My orders →</Link></section>,
  notFoundComponent: () => <p className={pageClass}>Order not found.</p>,
});
function Order() {
  const { id } = Route.useParams(); const { data: o } = useSuspenseQuery(orderQuery(id));
  return <section className={`${pageClass} max-w-3xl`}><div className="rounded-2xl bg-secondary p-6"><p className="text-sm font-bold uppercase tracking-widest text-accent">Order request received</p><h1 className="mt-2 break-all font-display text-3xl font-bold text-primary">{o.order_number}</h1><div className="mt-4"><Status value={o.status} /></div><p className="mt-4">{o.status === 'pending' ? 'This is a request, not a confirmed order. Staff will check stock and contact you to agree on payment and fulfilment.' : 'Your current order status is shown above.'}</p><p className="mt-3 text-sm text-muted-foreground">Payment: <span className="capitalize">{o.payment_status.replaceAll('_', ' ')}</span>. No online payment has been taken.</p></div>
    <h2 className="mt-8 font-display text-2xl text-primary">Your chicken</h2><div className="mt-4 divide-y divide-border rounded-xl border border-border px-5">{o.order_items.map((i, index) => <div key={index} className="flex justify-between gap-4 py-4"><div className="min-w-0"><p className="font-bold">{i.product_name}</p><p className="mt-1 text-sm text-muted-foreground">{i.sale_type === 'weight' ? `${i.quantity / 1000}kg` : `${i.quantity} ${i.unit_label}`}</p></div><strong className="shrink-0">{formatUGX(i.line_total)}</strong></div>)}</div>
    <div className="mt-5 space-y-2 text-right"><p>Subtotal: <strong>{formatUGX(o.subtotal)}</strong></p><p>Delivery fee: <strong>{o.delivery_fee === null ? 'Staff will confirm' : formatUGX(o.delivery_fee)}</strong></p><p className="text-xl font-bold text-primary">{o.total === null ? 'Final total to be confirmed' : `Total: ${formatUGX(o.total)}`}</p></div>
    <div className="mt-7 rounded-xl border border-border p-5"><h2 className="font-display text-xl text-primary">{o.fulfilment === 'collection' ? 'Collection details' : 'Delivery request'}</h2><p className="mt-3">{o.customer_name} · {o.phone}</p><p className="mt-2 text-sm">{o.fulfilment === 'collection' ? 'Nabusugwe Trading Centre. Please wait for staff to confirm your collection time.' : o.delivery_address}</p>{o.preferred_time && <p className="mt-2 text-sm">Requested time: {o.preferred_time} (subject to confirmation)</p>}{o.instructions && <p className="mt-2 text-sm">Instructions: {o.instructions}</p>}</div><div className="mt-6 flex flex-wrap gap-6 font-semibold text-accent"><Link to="/account">My account / order history</Link><Link to="/shop">Continue shopping →</Link></div><p className="mt-5 text-xs text-muted-foreground">Guest receipt access lasts while your private cart cookie remains in this browser. Signing out clears that access.</p></section>;
}
