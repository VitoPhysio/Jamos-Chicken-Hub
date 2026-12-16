import { createFileRoute, Link } from '@tanstack/react-router';
import { ChefHat, MapPin, PackageCheck, Scale } from 'lucide-react';
import { actionClass, pageClass } from '@/features/ordering/ui';

export const Route = createFileRoute('/about')({
  head: () => ({ meta: [
    { title: 'About JAMOS Chicken Hub | Nabusugwe' },
    { name: 'description', content: 'Meet JAMOS Chicken Hub: flexible chicken quantities, practical cooking guidance and convenient collection or delivery in Nabusugwe.' },
    { property: 'og:title', content: 'About JAMOS Chicken Hub' },
    { property: 'og:description', content: 'Chicken Your Way. Cook It Better.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: About,
});

const values = [
  { icon: Scale, title: 'The right amount', text: 'Choose selected cuts by weight, whole birds by unit, or convenient packs.' },
  { icon: PackageCheck, title: 'Prepared for you', text: 'Clear product, preparation and storage information helps you buy with confidence.' },
  { icon: ChefHat, title: 'Better-tasting meals', text: 'JAMOS Kitchen connects practical recipes with the chicken needed to prepare them.' },
];

function About() {
  return <>
    <section className="bg-secondary"><div className={`${pageClass} max-w-6xl py-16`}><p className="font-bold uppercase tracking-widest text-accent">About JAMOS</p><h1 className="mt-3 max-w-3xl font-display text-4xl font-bold text-primary sm:text-5xl">Chicken Your Way. Cook It Better.</h1><p className="mt-5 max-w-2xl text-lg text-muted-foreground">JAMOS Chicken Hub helps households and businesses in Nabusugwe choose chicken in practical quantities and turn it into enjoyable meals.</p></div></section>
    <section className={`${pageClass} max-w-6xl`}><div className="grid gap-10 md:grid-cols-2"><div><h2 className="font-display text-3xl font-bold text-primary">More choice, less guesswork</h2><p className="mt-4">We bring broiler chicken, hardy dual-purpose Kuroilers, local chicken and edible parts together in one place. Customers can select the type and quantity that suits their meal, family or business rather than taking a one-size-fits-all option.</p><p className="mt-4">Our online shop makes product details and current availability easier to review before requesting collection or delivery.</p></div><div className="rounded-2xl bg-primary p-7 text-primary-foreground"><MapPin className="h-9 w-9 text-highlight" /><h2 className="mt-4 font-display text-2xl font-bold">Rooted in Nabusugwe</h2><p className="mt-3 text-primary-foreground/85">Find us at Nabusugwe Trading Centre, Uganda. Contact the team to arrange collection or ask whether delivery is available to your location.</p><Link to="/contact" className="mt-5 inline-block font-bold text-highlight">Contact JAMOS →</Link></div></div>
      <div className="mt-12 grid gap-5 sm:grid-cols-3">{values.map(value => <div key={value.title} className="rounded-2xl border border-border p-6"><value.icon className="h-8 w-8 text-accent" /><h3 className="mt-4 font-display text-xl font-bold text-primary">{value.title}</h3><p className="mt-2 text-sm text-muted-foreground">{value.text}</p></div>)}</div>
      <div className="mt-12 rounded-2xl bg-secondary p-7 sm:flex sm:items-center sm:justify-between"><div><h2 className="font-display text-2xl font-bold text-primary">Ready to choose your chicken?</h2><p className="mt-2 text-muted-foreground">Browse the shop or start with a JAMOS Kitchen recipe.</p></div><div className="mt-5 flex flex-wrap gap-3 sm:mt-0"><Link to="/shop" className={actionClass}>Shop chicken</Link><Link to="/kitchen" className="inline-flex items-center rounded-full border border-primary px-6 py-3 font-bold text-primary">Explore recipes</Link></div></div>
    </section>
  </>;
}
