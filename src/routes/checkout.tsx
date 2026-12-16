import { createFileRoute, Link, useNavigate, useHydrated } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { cartQuery } from '../features/ordering/queries';
import { submitOrder, getCustomer } from '../features/ordering/ordering.functions';
import { checkoutSchema, type CheckoutInput, orderTotals } from '../features/ordering/rules';
import { actionClass, inputClass, pageClass, pageHead, Failure } from '../features/ordering/ui';
import { formatUGX, lineTotal } from '../features/catalog/pricing';
import { useCustomerAuth } from '../features/auth/AuthProvider';
import { PhoneInput } from '../features/ordering/PhoneInput';
export const Route = createFileRoute('/checkout')({
  loader: ({ context }) => context.queryClient.ensureQueryData(cartQuery()),
  head: () => pageHead('Checkout', 'Request collection or delivery from Jamos Chicken Hub.'),
  component: Checkout,
  errorComponent: () => <p className={pageClass}>Checkout could not load. Please refresh.</p>,
  notFoundComponent: () => <p className={pageClass}>Checkout not found.</p>,
});
function Checkout() {
  const { data: items } = useSuspenseQuery(cartQuery()); const { user } = useCustomerAuth();
  const hydrated = useHydrated(); const qc = useQueryClient(); const navigate = useNavigate();
  const submit = useServerFn(submitOrder);
  const mutation = useMutation({ mutationFn: submit, onSuccess: async ({ id }) => { await qc.invalidateQueries({ queryKey: ['cart'] }); await qc.invalidateQueries({ queryKey: ['customer'] }); await navigate({ to: '/orders/$id', params: { id } }); } });
  const [form, setForm] = useState<CheckoutInput>({ customer_name: '', phone: '', email: '', fulfilment: 'collection', delivery_address: '', instructions: '', preferred_time: '' });
  const [error, setError] = useState<string | null>(null);
  const fetchCustomer = useServerFn(getCustomer);
  const savedDetails = useMutation({ mutationFn: fetchCustomer, onSuccess: ({ profile, email }) => setForm(current => ({ ...current, customer_name: profile.display_name, phone: profile.phone, delivery_address: profile.delivery_address, email })) });
  const subtotal = items.reduce((sum, i) => sum + lineTotal(i.product.sale_type, i.product.price, i.quantity), 0);
  const totals = orderTotals(subtotal, form.fulfilment);
  function field(key: keyof Omit<CheckoutInput, 'fulfilment'>, label: string, required = false, maxLength = 100, type = 'text') { return <label className="block text-sm font-semibold">{label}<input required={required} maxLength={maxLength} type={type} className={inputClass} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} /></label>; }
  if (!items.length) return <section className={pageClass}><h1 className="font-display text-3xl text-primary">Your cart is empty</h1><Link to="/shop" className={`${actionClass} mt-5`}>Shop chicken</Link></section>;
  return <section className={pageClass}><Link to="/cart" className="text-sm font-bold text-accent">← Back to cart</Link><h1 className="mt-3 font-display text-4xl font-bold text-primary">Checkout</h1><p className="mt-2 text-muted-foreground">A fresh order, made your way. We’ll review it before confirming.</p>
    {!user && <p className="mt-5 rounded-lg bg-secondary p-4 text-sm">Continue as a guest, or <Link to="/auth" className="font-bold text-accent underline">sign in</Link> to keep your order history.</p>}
    <form onSubmit={e => { e.preventDefault(); const result = checkoutSchema.safeParse(form); if (!result.success) { setError(result.error.issues[0]?.message ?? 'Check your details.'); return; } setError(null); mutation.mutate({ data: result.data }); }} className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-5 rounded-2xl border border-border p-6"><h2 className="font-display text-2xl text-primary">Your details</h2>
        {user && <button type="button" disabled={savedDetails.isPending} onClick={() => savedDetails.mutate({})} className="text-sm font-bold text-accent">{savedDetails.isPending ? 'Loading saved details…' : 'Use my saved details'}</button>}
        {savedDetails.error && <Failure error={savedDetails.error} />}
        {field('customer_name', 'Customer name', true)}<PhoneInput required label="Telephone number *" value={form.phone} onChange={phone => setForm({ ...form, phone })} />{field('email', 'Email address (optional)', false, 255, 'email')}
        <fieldset><legend className="mb-3 text-sm font-semibold">How would you like your order?</legend><div className="grid gap-3 sm:grid-cols-2">{(['collection', 'delivery'] as const).map(value => <label key={value} className={`cursor-pointer rounded-xl border p-4 ${form.fulfilment === value ? 'border-primary bg-secondary' : 'border-border'}`}><input type="radio" name="fulfilment" value={value} checked={form.fulfilment === value} onChange={() => setForm({ ...form, fulfilment: value })} className="mr-2" /><strong className="capitalize">{value}</strong><p className="mt-2 text-xs text-muted-foreground">{value === 'collection' ? 'Collect at Nabusugwe Trading Centre. No delivery fee.' : 'Request delivery. Staff confirms availability and the fee.'}</p></label>)}</div></fieldset>
        {form.fulfilment === 'delivery' && field('delivery_address', 'Delivery location and directions', true, 500)}
        {field('preferred_time', 'Preferred date / time (subject to confirmation)')}
        <label className="block text-sm font-semibold">Additional instructions (optional)<textarea maxLength={1000} rows={3} value={form.instructions} onChange={e => setForm({ ...form, instructions: e.target.value })} className={inputClass} /></label>
        {(error || mutation.error) && <Failure error={error ? new Error(error) : mutation.error} />}
      </div>
      <aside className="h-fit rounded-2xl bg-secondary p-6"><h2 className="font-display text-2xl text-primary">Review your request</h2><div className="my-4 space-y-3">{items.map(i => <div key={i.product.id} className="flex justify-between gap-3 text-sm"><span className="min-w-0">{i.product.name} <span className="block text-muted-foreground">{i.product.sale_type === 'weight' ? `${i.quantity / 1000}kg` : `${i.quantity} ${i.product.unit_label}`}</span></span><strong className="shrink-0">{formatUGX(lineTotal(i.product.sale_type, i.product.price, i.quantity))}</strong></div>)}</div><div className="border-t border-border pt-4"><p className="flex justify-between"><span>Subtotal</span><strong>{formatUGX(subtotal)}</strong></p><p className="mt-3 flex justify-between text-sm"><span>Delivery fee</span><strong>{totals.delivery_fee === null ? 'To be confirmed' : formatUGX(0)}</strong></p><p className="mt-4 font-bold text-primary">{totals.total === null ? 'Final total: awaiting delivery fee' : `Total: ${formatUGX(totals.total)}`}</p></div><p className="my-5 text-sm text-muted-foreground">No online payment. Staff will confirm stock, payment arrangements{form.fulfilment === 'delivery' ? ', and your delivery fee' : ''} before accepting the order.</p><button disabled={!hydrated || mutation.isPending} className={`${actionClass} w-full`}>{mutation.isPending ? 'Submitting…' : 'Submit order request'}</button></aside>
    </form></section>;
}
