import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { customerQuery } from '../../features/ordering/queries';
import { saveProfile, clearCartIdentity } from '../../features/ordering/ordering.functions';
import { profileSchema } from '../../features/ordering/rules';
import { actionClass, inputClass, pageClass, pageHead, Failure, Status } from '../../features/ordering/ui';
import { formatUGX } from '../../features/catalog/pricing';
import { PhoneInput } from '../../features/ordering/PhoneInput';
import { useCustomerAuth } from '../../features/auth/AuthProvider';
export const Route = createFileRoute('/_authenticated/account')({
  loader: ({ context }) => context.queryClient.ensureQueryData(customerQuery()),
  head: () => pageHead('My account', 'Manage your customer details and follow your JAMOS orders.'),
  component: Account,
  errorComponent: () => <p className={pageClass}>Your account could not load. Please refresh or sign in again.</p>,
  notFoundComponent: () => <p className={pageClass}>Account not found.</p>,
});
function Account() {
  const { isAdmin } = useCustomerAuth();
  const { data } = useSuspenseQuery(customerQuery()); const qc = useQueryClient(); const navigate = useNavigate(); const save = useServerFn(saveProfile); const forget = useServerFn(clearCartIdentity);
  const [form, setForm] = useState(data.profile); const [validation, setValidation] = useState<string | null>(null);
  const mutation = useMutation({ mutationFn: save, onSuccess: () => qc.invalidateQueries({ queryKey: ['customer'] }) });
  const logout = useMutation({ mutationFn: async () => { await qc.cancelQueries(); qc.clear(); const result = await supabase.auth.signOut(); if (result.error) throw new Error('Sign-out failed. Please try again.'); await forget(); await navigate({ to: '/auth', replace: true }); } });
  return <section className={pageClass}><div className="grid gap-4 sm:flex sm:items-center sm:justify-between"><div><h1 className="font-display text-4xl font-bold text-primary">My account</h1>{isAdmin && <Link to="/admin" className="mt-2 inline-block text-sm font-semibold text-accent">Admin dashboard →</Link>}<p className="mt-2 text-muted-foreground">{data.email}</p></div><button disabled={logout.isPending} onClick={() => logout.mutate()} className="w-fit rounded-full border border-border px-5 py-2 font-semibold">Sign out</button></div>{logout.error && <Failure error={logout.error} />}
    <div className="mt-8 grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]"><form onSubmit={e => { e.preventDefault(); const result = profileSchema.safeParse(form); if (!result.success) { setValidation(result.error.issues[0]?.message ?? 'Check your details.'); return; } setValidation(null); mutation.mutate({ data: result.data }); }} className="h-fit space-y-4 rounded-2xl border border-border p-6"><h2 className="font-display text-2xl text-primary">Saved details</h2><label className="block text-sm font-semibold">Name<input maxLength={100} value={form.display_name} onChange={e => setForm({ ...form, display_name: e.target.value })} className={inputClass} /></label><PhoneInput label="Phone number" value={form.phone} onChange={phone => setForm({ ...form, phone })} /><label className="block text-sm font-semibold">Saved delivery address<textarea maxLength={500} value={form.delivery_address} onChange={e => setForm({ ...form, delivery_address: e.target.value })} className={inputClass} /></label>{(validation || mutation.error) && <Failure error={validation ? new Error(validation) : mutation.error} />}{mutation.isSuccess && <p role="status" className="text-sm text-primary">Your details are saved.</p>}<button disabled={mutation.isPending} className={`${actionClass} w-full`}>Save details</button></form>
    <div><h2 className="font-display text-2xl font-semibold text-primary">Your orders</h2><p className="mt-2 text-sm text-muted-foreground">Submitted orders remain pending until the business confirms them.</p>{!data.orders.length ? <div className="mt-5 rounded-xl bg-secondary p-6"><p>No orders yet.</p><Link to="/shop" className="mt-4 inline-block font-bold text-accent">Shop chicken →</Link></div> : <div className="mt-5 space-y-4">{data.orders.map(o => <Link key={o.id} to="/orders/$id" params={{ id: o.id }} className="block rounded-xl border border-border p-5"><div className="flex flex-wrap items-center justify-between gap-3"><strong className="text-primary">{o.order_number}</strong><Status value={o.status} /></div><p className="mt-3 text-sm text-muted-foreground">{new Date(o.created_at).toLocaleDateString('en-GB', { timeZone: 'Africa/Kampala' })} · {o.fulfilment}</p><p className="mt-2 font-bold">{o.total === null ? `${formatUGX(o.subtotal)} + delivery fee to confirm` : formatUGX(o.total)}</p><span className="mt-3 inline-block text-sm font-semibold text-accent">View order →</span></Link>)}</div>}</div></div></section>;
}
