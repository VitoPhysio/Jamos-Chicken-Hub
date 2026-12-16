import { createFileRoute, Link, redirect } from '@tanstack/react-router';
import { useSuspenseQuery, useMutation, useQueryClient, queryOptions } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { adminOrders, addAdmin, updateOrder, updateBulkRequest, updateProduct } from '@/features/admin/admin.functions';
import { orderStatuses, paymentStatuses, bulkStatuses, statusLabel, confirmedTotal } from '@/features/admin/management';
import { pageClass, pageHead, inputClass, actionClass, Failure } from '@/features/ordering/ui';
import { formatUGX } from '@/features/catalog/pricing';
import { whatsAppNumber } from '@/features/ordering/phone';

const ordersQuery = () => queryOptions({ queryKey: ['admin-orders'], queryFn: () => adminOrders(), staleTime: 0, refetchInterval: 30000, refetchOnWindowFocus: true });
type Data = Awaited<ReturnType<typeof adminOrders>>;
const tabs = ['orders', 'bulk', 'products', 'team'] as const;

export const Route = createFileRoute('/admin/')({
  ssr: false,
  validateSearch: z.object({ tab: z.string().optional(), status: z.string().optional() }),
  beforeLoad: async () => { const { data } = await supabase.auth.getUser(); if (!data.user) throw redirect({ to: '/auth' }); },
  loader: ({ context }) => context.queryClient.ensureQueryData(ordersQuery()),
  head: () => pageHead('Admin dashboard', 'Private JAMOS order management.'),
  component: Admin,
  errorComponent: () => <section className={pageClass}><h1 className="text-2xl font-bold text-primary">Admin access unavailable</h1><p className="mt-4">Sign in with an authorized admin account. The owner must confirm their email first.</p><Link to="/auth" className={`${actionClass} mt-4`}>Sign in</Link></section>,
  notFoundComponent: () => <p>Page not found.</p>,
});

const pill = 'rounded-full px-2.5 py-0.5 text-xs font-bold capitalize';
const tone = (s: string) => ['completed', 'paid', 'confirmed'].includes(s) ? 'bg-primary/10 text-primary' : s === 'cancelled' || s === 'refunded' ? 'bg-destructive/10 text-destructive' : 'bg-highlight/30 text-foreground';
const selectClass = `${inputClass} capitalize`;

function useSave<T>(fn: (a: { data: T }) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-orders'] }) });
}

function Admin() {
  const { data, refetch, isFetching } = useSuspenseQuery(ordersQuery());
  const search = Route.useSearch();
  const tab = tabs.includes(search.tab as never) ? search.tab! : 'orders';
  const pending = data.orders.filter(o => o.status === 'pending').length;
  const newBulk = data.bulkRequests.filter(b => b.status === 'new').length;
  const lowStock = data.products.filter(p => p.stock_quantity <= 5).length;
  const visibleTabs = data.superAdmin ? tabs : tabs.filter(t => t !== 'team');
  return <section className={`${pageClass} max-w-6xl`}>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-display text-4xl font-bold text-primary">JAMOS admin</h1><p className="mt-2 text-muted-foreground">Manage orders, bulk requests and stock.</p></div><button className={actionClass} onClick={() => void refetch()}>{isFetching ? 'Refreshing…' : 'Refresh'}</button></div>
    <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
      {[['Pending orders', pending], ['New bulk requests', newBulk], ['Low stock items', lowStock], ['Orders shown', data.orders.length]].map(([l, v]) => <div key={l} className="rounded-xl border border-border bg-card p-4"><p className="text-sm text-muted-foreground">{l}</p><p className="mt-1 font-display text-3xl font-bold text-primary">{v}</p></div>)}
    </div>
    <nav className="mt-8 flex flex-wrap gap-2 border-b border-border pb-3">{visibleTabs.map(t => <Link key={t} to="/admin" search={{ tab: t }} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${tab === t ? 'bg-primary text-primary-foreground' : 'bg-secondary text-primary'}`}>{t === 'bulk' ? 'Bulk requests' : t}</Link>)}</nav>
    <div className="mt-6">
      {tab === 'orders' && <Orders data={data} filter={search.status} />}
      {tab === 'bulk' && <div className="grid gap-4 lg:grid-cols-2">{!data.bulkRequests.length && <p>No bulk requests yet.</p>}{data.bulkRequests.map(r => <BulkCard key={r.id} r={r} />)}</div>}
      {tab === 'products' && <div className="space-y-3">{data.products.map(p => <ProductRow key={p.id} p={p} />)}</div>}
      {tab === 'team' && data.superAdmin && <Team />}
    </div>
  </section>;
}

function Orders({ data, filter }: { data: Data; filter?: string | undefined }) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const list = data.orders.filter(o => (!filter || o.status === filter) && (!term || `${o.order_number} ${o.customer_name} ${o.phone}`.toLowerCase().includes(term)));
  return <>
    <label className="mb-4 block max-w-md text-sm font-semibold">Find an order<input className={inputClass} value={query} onChange={e => setQuery(e.target.value)} placeholder="Order number, customer or phone" /></label>
    <div className="mb-4 flex flex-wrap gap-2"><Link to="/admin" search={{ tab: 'orders' }} className={`${pill} ${!filter ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>All</Link>{orderStatuses.map(s => <Link key={s} to="/admin" search={{ tab: 'orders', status: s }} className={`${pill} ${filter === s ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>{statusLabel(s)}</Link>)}</div>
    <div className="space-y-4">{!list.length && <p>No orders here.</p>}{list.map(o => <OrderCard key={o.id} o={o} />)}</div>
  </>;
}

function OrderCard({ o }: { o: Data['orders'][number] }) {
  const save = useSave(useServerFn(updateOrder));
  const [status, setStatus] = useState(o.status);
  const [payment, setPayment] = useState(o.payment_status);
  const [fee, setFee] = useState(o.delivery_fee === null ? '' : String(o.delivery_fee));
  const feeValue = o.fulfilment === 'delivery' && fee !== '' ? Number(fee) : o.fulfilment === 'collection' ? 0 : null;
  const total = confirmedTotal(o.subtotal, o.fulfilment, feeValue);
  return <article className="rounded-xl border border-border bg-card p-5">
    <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-lg text-primary">{o.order_number}</strong><div className="flex gap-2"><span className={`${pill} ${tone(o.status)}`}>{statusLabel(o.status)}</span><span className={`${pill} ${tone(o.payment_status)}`}>{o.payment_status}</span></div></div>
    <div className="mt-3 grid gap-4 md:grid-cols-2">
      <div className="text-sm"><p className="font-semibold">{o.customer_name} · <a className="text-accent" href={`tel:${o.phone}`}>{o.phone}</a></p><p className="capitalize">{o.fulfilment}{o.delivery_address && ` · ${o.delivery_address}`}</p>{o.preferred_time && <p>Preferred: {o.preferred_time}</p>}<ul className="my-2 list-disc pl-5">{o.order_items.map((i, n) => <li key={n}>{i.product_name} · {i.sale_type === 'weight' ? `${i.quantity} g` : `${i.quantity} ${i.unit_label}`} · {formatUGX(i.line_total)}</li>)}</ul>{o.instructions && <p className="italic">“{o.instructions}”</p>}<p className="mt-2 text-xs text-muted-foreground">Placed {new Date(o.created_at).toLocaleString('en-GB')}</p></div>
      <form className="space-y-3 rounded-lg bg-secondary/50 p-4" onSubmit={e => { e.preventDefault(); save.mutate({ data: { id: o.id, updated_at: o.updated_at, status, payment_status: payment, delivery_fee: o.fulfilment === 'delivery' ? (fee === '' ? null : Number(fee)) : null } }); }}>
        <label className="block text-sm font-semibold">Order status<select className={selectClass} value={status} onChange={e => setStatus(e.target.value)}>{orderStatuses.filter(s => o.fulfilment === 'delivery' || s !== 'out_for_delivery').map(s => <option key={s} value={s}>{statusLabel(s)}</option>)}</select></label>
        <label className="block text-sm font-semibold">Payment<select className={selectClass} value={payment} onChange={e => setPayment(e.target.value)}>{paymentStatuses.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
        {o.fulfilment === 'delivery' && <label className="block text-sm font-semibold">Delivery fee (UGX)<input type="number" min={0} step={500} className={inputClass} value={fee} onChange={e => setFee(e.target.value)} placeholder="Confirm fee" /></label>}
        <p className="font-bold">Subtotal {formatUGX(o.subtotal)} · {total === null ? 'Total awaits delivery fee' : `Total ${formatUGX(total)}`}</p>
        <div className="flex flex-wrap gap-3"><button disabled={save.isPending} className={actionClass}>{save.isPending ? 'Saving…' : 'Save changes'}</button><a className="self-center font-semibold text-accent" target="_blank" rel="noreferrer" href={`https://wa.me/${whatsAppNumber(o.phone)}?text=${encodeURIComponent(`Hello ${o.customer_name}, JAMOS Chicken Hub: your order ${o.order_number} is ${statusLabel(status).toLowerCase()}.${total !== null ? ` Total ${formatUGX(total)}.` : ''}`)}`}>Message customer ↗</a></div>
        {save.error && <Failure error={save.error} />}{save.isSuccess && <p role="status" className="text-sm text-primary">Saved.</p>}
      </form>
    </div>
  </article>;
}

function BulkCard({ r }: { r: Data['bulkRequests'][number] }) {
  const save = useSave(useServerFn(updateBulkRequest));
  const [status, setStatus] = useState(r.status);
  return <article className="rounded-xl border border-border bg-card p-5">
    <div className="flex flex-wrap justify-between gap-2"><strong className="text-primary">{r.business_name}</strong><span className={`${pill} ${tone(r.status)}`}>{r.status}</span></div>
    <p className="mt-2 text-sm">{r.contact_name} · <a className="font-semibold text-accent" href={`tel:${r.phone}`}>{r.phone}</a> · <a className="break-all text-muted-foreground" href={`mailto:${r.email}`}>{r.email}</a></p>
    <p className="mt-2 font-semibold">{r.quantity} {r.quantity_unit} · {r.chicken_type}</p><p className="text-sm">Preferred date: {new Date(`${r.preferred_date}T12:00:00`).toLocaleDateString('en-GB')}</p>{r.instructions && <p className="mt-2 text-sm italic">“{r.instructions}”</p>}
    <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); save.mutate({ data: { id: r.id, updated_at: r.updated_at, status } }); }}><label className="text-sm font-semibold">Progress<select className={selectClass} value={status} onChange={e => setStatus(e.target.value)}>{bulkStatuses.map(s => <option key={s} value={s}>{s}</option>)}</select></label><button disabled={save.isPending} className={actionClass}>Save</button><a className="font-semibold text-accent" target="_blank" rel="noreferrer" href={`https://wa.me/${whatsAppNumber(r.phone)}?text=${encodeURIComponent(`Hello ${r.contact_name}, JAMOS Chicken Hub is following up on your bulk request for ${r.quantity} ${r.quantity_unit} of ${r.chicken_type}.`)}`}>WhatsApp ↗</a></form>
    {save.error && <Failure error={save.error} />}{save.isSuccess && <p role="status" className="text-sm text-primary">Saved.</p>}
  </article>;
}

function ProductRow({ p }: { p: Data['products'][number] }) {
  const save = useSave(useServerFn(updateProduct));
  const [f, setF] = useState({ name: p.name, short_description: p.short_description ?? '', price: String(p.price), stock_quantity: String(p.stock_quantity), is_active: p.is_active, is_featured: p.is_featured });
  return <form className="grid gap-3 rounded-xl border border-border bg-card p-4 md:grid-cols-[2fr_1fr_1fr_auto] md:items-end" onSubmit={e => { e.preventDefault(); save.mutate({ data: { id: p.id, updated_at: p.updated_at, name: f.name, short_description: f.short_description, price: Number(f.price), stock_quantity: Number(f.stock_quantity), is_active: f.is_active, is_featured: f.is_featured } }); }}>
    <label className="text-sm font-semibold">Name <span className="font-normal text-muted-foreground">({p.sale_type}, per {p.unit_label})</span><input className={inputClass} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
    <label className="text-sm font-semibold">Price (UGX)<input type="number" min={0} className={inputClass} value={f.price} onChange={e => setF({ ...f, price: e.target.value })} /></label>
    <label className="text-sm font-semibold">Stock{Number(f.stock_quantity) <= 5 && <span className="ml-2 text-destructive">Low</span>}<input type="number" min={0} step="any" className={inputClass} value={f.stock_quantity} onChange={e => setF({ ...f, stock_quantity: e.target.value })} /></label>
    <div className="flex flex-wrap items-center gap-3 text-sm"><label className="flex items-center gap-1"><input type="checkbox" checked={f.is_active} onChange={e => setF({ ...f, is_active: e.target.checked })} />On sale</label><label className="flex items-center gap-1"><input type="checkbox" checked={f.is_featured} onChange={e => setF({ ...f, is_featured: e.target.checked })} />Featured</label><button disabled={save.isPending} className={actionClass}>Save</button></div>
    <label className="text-sm font-semibold md:col-span-4">Short description<input className={inputClass} value={f.short_description} onChange={e => setF({ ...f, short_description: e.target.value })} /></label>
    {save.error && <div className="md:col-span-4"><Failure error={save.error} /></div>}{save.isSuccess && <p role="status" className="text-sm text-primary md:col-span-4">Saved.</p>}
  </form>;
}

function Team() {
  const [email, setEmail] = useState('');
  const mutation = useMutation({ mutationFn: useServerFn(addAdmin) });
  return <form className="max-w-lg rounded-xl border border-border bg-card p-5" onSubmit={e => { e.preventDefault(); mutation.mutate({ data: { email: email.trim() } }); }}><h2 className="text-xl font-bold text-primary">Add an admin</h2><p className="my-2 text-sm">They must create an account and confirm their email first.</p><label>Admin email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClass} /></label><button disabled={mutation.isPending} className={`${actionClass} mt-3`}>Grant admin access</button>{mutation.error && <Failure error={mutation.error} />}{mutation.isSuccess && <p role="status">Admin access granted.</p>}</form>;
}
