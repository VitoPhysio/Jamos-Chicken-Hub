import { createFileRoute, Link } from '@tanstack/react-router';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { actionClass, pageClass } from '@/features/ordering/ui';

export const Route = createFileRoute('/contact')({
  head: () => ({ meta: [
    { title: 'Contact JAMOS Chicken Hub | Nabusugwe' },
    { name: 'description', content: 'Call, email or WhatsApp JAMOS Chicken Hub about orders, collection, delivery and bulk supply.' },
    { property: 'og:title', content: 'Contact JAMOS Chicken Hub' },
    { property: 'og:description', content: 'Reach JAMOS Chicken Hub at Nabusugwe Trading Centre.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Contact,
});

function Contact() {
  return <section className={`${pageClass} max-w-6xl`}><div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"><div><p className="font-bold uppercase tracking-widest text-accent">Talk to JAMOS</p><h1 className="mt-3 font-display text-4xl font-bold text-primary">How can we help?</h1><p className="mt-4 text-muted-foreground">Ask about chicken availability, an existing order, collection arrangements or delivery to your area. Orders and requested times are confirmed by our staff.</p><a href="https://wa.me/256703980570?text=Hello%20JAMOS%20Chicken%20Hub%2C%20I%20would%20like%20to%20make%20an%20enquiry." target="_blank" rel="noreferrer" className={`${actionClass} mt-7`}><MessageCircle className="mr-2 h-5 w-5" />Chat on WhatsApp</a></div><div className="grid gap-4 sm:grid-cols-2">
    <a href="tel:+256703980570" className="rounded-2xl border border-border p-6"><Phone className="h-7 w-7 text-accent" /><h2 className="mt-4 font-display text-xl font-bold text-primary">Call us</h2><p className="mt-2 font-semibold">+256 703 980 570</p><p className="mt-2 text-sm text-muted-foreground">Tap to telephone JAMOS.</p></a>
    <a href="mailto:jamoschickenhub@gmail.com" className="rounded-2xl border border-border p-6"><Mail className="h-7 w-7 text-accent" /><h2 className="mt-4 font-display text-xl font-bold text-primary">Email</h2><p className="mt-2 break-all font-semibold">jamoschickenhub@gmail.com</p><p className="mt-2 text-sm text-muted-foreground">For questions and business enquiries.</p></a>
    <div className="rounded-2xl bg-secondary p-6 sm:col-span-2"><MapPin className="h-7 w-7 text-accent" /><h2 className="mt-4 font-display text-xl font-bold text-primary">Visit or collect</h2><p className="mt-2 font-semibold">Nabusugwe Trading Centre, Uganda</p><p className="mt-2 text-sm text-muted-foreground">Please wait for staff to confirm your collection time before travelling.</p></div>
  </div></div><div className="mt-12 rounded-2xl bg-primary p-7 text-primary-foreground sm:flex sm:items-center sm:justify-between"><div><h2 className="font-display text-2xl font-bold">Planning an event or buying for a business?</h2><p className="mt-2 text-primary-foreground/85">Send the quantity and preferred date for a tailored quotation.</p></div><Link to="/bulk-orders" className={`${actionClass} mt-5 shrink-0 sm:mt-0`}>Request a bulk quote</Link></div></section>;
}
