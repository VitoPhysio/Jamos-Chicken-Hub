import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Building2, CalendarDays, FileCheck2 } from 'lucide-react';
import { submitBulkRequest } from '@/features/bulk/bulk.functions';
import { bulkRequestSchema, type BulkRequestInput } from '@/features/bulk/rules';
import { actionClass, Failure, inputClass, pageClass } from '@/features/ordering/ui';

export const Route = createFileRoute('/bulk-orders')({
  head: () => ({ meta: [
    { title: 'Bulk Chicken Orders & Quotes | JAMOS' },
    { name: 'description', content: 'Request a tailored chicken quotation for your restaurant, hotel, food business, school or event.' },
    { property: 'og:title', content: 'Bulk Chicken Orders & Quotes | JAMOS' },
    { property: 'og:description', content: 'Tell JAMOS the chicken type, quantity and preferred date for a tailored quotation.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: BulkOrders,
});

const initialForm: BulkRequestInput = { businessName: '', contactName: '', phone: '', email: '', chickenType: 'Broiler chicken', quantity: 10, quantityUnit: 'kg', preferredDate: '', instructions: '' };

function BulkOrders() {
  const [form, setForm] = useState(initialForm);
  const [validation, setValidation] = useState<string | null>(null);
  const submit = useServerFn(submitBulkRequest);
  const mutation = useMutation({ mutationFn: submit, onSuccess: () => window.scrollTo({ top: 0 }) });
  function send(event: React.FormEvent) {
    event.preventDefault();
    const result = bulkRequestSchema.safeParse(form);
    if (!result.success) { setValidation(result.error.issues[0]?.message ?? 'Please review your request.'); return; }
    setValidation(null); mutation.mutate({ data: result.data });
  }
  return <>
    <section className="bg-secondary"><div className={`${pageClass} max-w-6xl py-14`}><p className="font-bold uppercase tracking-widest text-accent">For businesses & events</p><h1 className="mt-3 max-w-3xl font-display text-4xl font-bold text-primary sm:text-5xl">Buy more chicken, with a quote built for you.</h1><p className="mt-4 max-w-2xl text-lg text-muted-foreground">Restaurants, hotels, food vendors, schools and event organisers can request a tailored supply quotation.</p><div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="flex gap-3"><Building2 className="h-6 w-6 shrink-0 text-accent" /><p className="text-sm"><strong className="block text-primary">Tell us what you need</strong>Chicken type, quantity and unit.</p></div><div className="flex gap-3"><CalendarDays className="h-6 w-6 shrink-0 text-accent" /><p className="text-sm"><strong className="block text-primary">Choose a preferred date</strong>Supply remains subject to confirmation.</p></div><div className="flex gap-3"><FileCheck2 className="h-6 w-6 shrink-0 text-accent" /><p className="text-sm"><strong className="block text-primary">Receive a tailored quote</strong>No retail price is applied automatically.</p></div></div></div></section>
    <section className={`${pageClass} max-w-3xl`}>{mutation.isSuccess ? <div role="status" className="rounded-2xl bg-secondary p-8 text-center"><FileCheck2 className="mx-auto h-10 w-10 text-primary" /><h2 className="mt-4 font-display text-3xl font-bold text-primary">Your request is with JAMOS.</h2><p className="mt-3">Our team will review availability, pricing and your preferred date before contacting you. This request is not yet a confirmed order.</p><button onClick={() => { mutation.reset(); setForm(initialForm); }} className="mt-6 font-bold text-accent">Submit another request</button></div> : <form onSubmit={send} className="rounded-2xl border border-border bg-card p-6 sm:p-8"><h2 className="font-display text-2xl font-bold text-primary">Request a quotation</h2><p className="mt-2 text-sm text-muted-foreground">Fields marked with * are required.</p><div className="mt-6 grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-semibold">Business / organisation *<input required maxLength={120} value={form.businessName} onChange={e => setForm({ ...form, businessName: e.target.value })} className={inputClass} /></label>
      <label className="text-sm font-semibold">Contact person *<input required maxLength={100} value={form.contactName} onChange={e => setForm({ ...form, contactName: e.target.value })} className={inputClass} /></label>
      <label className="text-sm font-semibold">Telephone *<input required type="tel" maxLength={25} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={inputClass} placeholder="+256…" /></label>
      <label className="text-sm font-semibold">Email *<input required type="email" maxLength={255} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inputClass} /></label>
      <label className="text-sm font-semibold sm:col-span-2">Chicken type *<select value={form.chickenType} onChange={e => setForm({ ...form, chickenType: e.target.value as BulkRequestInput['chickenType'] })} className={inputClass}><option>Broiler chicken</option><option>Local chicken</option><option>Edible parts</option><option>Mixed chicken products</option></select></label>
      <label className="text-sm font-semibold">Requested quantity *<input required type="number" min="0.5" step="0.5" value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} className={inputClass} /></label>
      <label className="text-sm font-semibold">Unit *<select value={form.quantityUnit} onChange={e => setForm({ ...form, quantityUnit: e.target.value as BulkRequestInput['quantityUnit'] })} className={inputClass}><option value="kg">Kilograms (kg)</option><option value="birds">Whole birds</option><option value="packs">Packs</option></select></label>
      <label className="text-sm font-semibold sm:col-span-2">Preferred delivery date *<input required type="date" value={form.preferredDate} onChange={e => setForm({ ...form, preferredDate: e.target.value })} className={inputClass} /></label>
      <label className="text-sm font-semibold sm:col-span-2">Special instructions<textarea maxLength={1000} rows={4} value={form.instructions} onChange={e => setForm({ ...form, instructions: e.target.value })} className={inputClass} placeholder="Cuts, packaging, delivery location or other requirements" /></label>
    </div>{(validation || mutation.error) && <Failure error={validation ? new Error(validation) : mutation.error} />}<button disabled={mutation.isPending} className={`${actionClass} mt-6 w-full`}>{mutation.isPending ? 'Submitting…' : 'Request my quotation'}</button><p className="mt-3 text-center text-xs text-muted-foreground">Submitting sends your details to JAMOS for this enquiry only.</p></form>}</section>
  </>;
}
