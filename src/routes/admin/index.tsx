import { createFileRoute, Link, redirect } from '@tanstack/react-router';
import { useSuspenseQuery, useMutation, queryOptions } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { adminOrders, addAdmin } from '@/features/admin/admin.functions';
import { pageClass, pageHead, inputClass, actionClass, Failure } from '@/features/ordering/ui';
import { formatUGX } from '@/features/catalog/pricing';
const ordersQuery = () => queryOptions({ queryKey: ['admin-orders'], queryFn: () => adminOrders(), staleTime: 0 });
export const Route = createFileRoute('/admin/')({
  ssr: false,
  beforeLoad: async () => { const { data } = await supabase.auth.getUser(); if (!data.user) throw redirect({ to: '/auth' }); },
  loader: ({ context }) => context.queryClient.ensureQueryData(ordersQuery()),
  head: () => pageHead('Admin orders', 'Private JAMOS order management.'),
  component: Admin,
  errorComponent: () => <section className={pageClass}><h1 className="text-2xl font-bold text-primary">Admin access unavailable</h1><p className="mt-4">Sign in with an authorized admin account. The owner must confirm their email first.</p><Link to="/auth" className={`${actionClass} mt-4`}>Sign in</Link></section>,
  notFoundComponent: () => <p>Page not found.</p>,
});
function Admin() {
  const { data, refetch } = useSuspenseQuery(ordersQuery());
  const [email, setEmail] = useState('');
  const grant = useServerFn(addAdmin);
  const mutation = useMutation({ mutationFn: grant });
  return <section className={`${pageClass} max-w-6xl`}><h1 className="font-display text-4xl font-bold text-primary">JAMOS admin</h1><p className="mt-3 text-muted-foreground">Review the latest orders and bulk quotation requests. Delivery fees still await staff confirmation.</p><button className={`${actionClass} mt-4`} onClick={() => void refetch()}>Refresh inbox</button>
    {data.superAdmin && <form className="my-6 rounded-xl border border-border p-5" onSubmit={e => { e.preventDefault(); mutation.mutate({ data: { email: email.trim() } }); }}><h2 className="text-xl font-bold text-primary">Add an admin</h2><p className="my-2 text-sm">They must create an account and confirm their email first.</p><label>Admin email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClass} /></label><button disabled={mutation.isPending} className={`${actionClass} mt-3`}>Grant admin access</button>{mutation.error && <Failure error={mutation.error} />}{mutation.isSuccess && <p role="status">Admin access granted.</p>}</form>}
    <h2 className="mt-10 font-display text-2xl font-bold text-primary">Bulk quotation requests</h2><div className="mt-4 grid gap-4 lg:grid-cols-2">{!data.bulkRequests.length && <p className="rounded-xl border border-border p-5">No bulk requests yet.</p>}{data.bulkRequests.map(request => <article key={request.id} className="rounded-xl border border-border p-5"><div className="flex flex-wrap justify-between gap-2"><strong className="text-primary">{request.business_name}</strong><span className="capitalize">{request.status}</span></div><p className="mt-2">{request.contact_name} · <a className="font-semibold text-accent" href={`tel:${request.phone}`}>{request.phone}</a></p><a className="break-all text-sm text-muted-foreground" href={`mailto:${request.email}`}>{request.email}</a><p className="mt-3 font-semibold">{request.quantity} {request.quantity_unit} · {request.chicken_type}</p><p className="mt-1 text-sm">Preferred date: {new Date(`${request.preferred_date}T12:00:00`).toLocaleDateString('en-GB')}</p>{request.instructions && <p className="mt-3 text-sm">{request.instructions}</p>}<a className="mt-3 inline-block font-semibold text-accent" target="_blank" rel="noreferrer" href={`https://wa.me/${request.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${request.contact_name}, JAMOS Chicken Hub is following up on your bulk request for ${request.quantity} ${request.quantity_unit} of ${request.chicken_type}.`)}`}>Follow up on WhatsApp ↗</a></article>)}</div>
    <h2 className="mt-10 font-display text-2xl font-bold text-primary">Customer orders</h2><div className="mt-4 space-y-4">{!data.orders.length && <p>No orders yet.</p>}{data.orders.map(o => <article key={o.id} className="rounded-xl border border-border p-5"><div className="flex flex-wrap justify-between gap-2"><strong className="text-primary">{o.order_number}</strong><span>{o.status}</span></div><p className="mt-2">{o.customer_name} · {o.phone}</p><p>{o.fulfilment} {o.delivery_address && `· ${o.delivery_address}`}</p><ul className="my-3">{o.order_items.map((i, n) => <li key={n}>{i.product_name} · {i.sale_type === 'weight' ? `${i.quantity} g` : `${i.quantity} ${i.unit_label}`}</li>)}</ul><p className="font-bold">{formatUGX(o.subtotal)}{o.total === null ? ' + delivery fee to confirm' : ` · Total ${formatUGX(o.total)}`}</p>{o.instructions && <p>{o.instructions}</p>}<a className="mt-3 inline-block font-semibold text-accent" target="_blank" rel="noreferrer" href={`https://wa.me/256703980570?text=${encodeURIComponent(`JAMOS order ${o.order_number}: ${o.customer_name}, ${o.phone}, ${o.fulfilment}. Subtotal ${formatUGX(o.subtotal)}.`)}`}>Share with JAMOS on WhatsApp ↗</a></article>)}</div><p className="mt-6 text-sm text-muted-foreground">WhatsApp sharing is manual; automatic alerts are paused until you are ready to connect WhatsApp Business.</p></section>;
}
