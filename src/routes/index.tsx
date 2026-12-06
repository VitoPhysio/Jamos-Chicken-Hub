import { createFileRoute, Link } from "@tanstack/react-router";
import { ChefHat, Scale, Truck, ShieldCheck } from "lucide-react";
import { formatUGX } from "../features/catalog/pricing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Jamos Chicken Hub | Fresh chicken by weight in Nabusugwe" },
      { name: "description", content: "Buy broiler, local chicken and edible parts in the exact amount you need, with cooking guidance." },
      { property: "og:title", content: "Jamos Chicken Hub" },
      { property: "og:description", content: "Choose better. Buy the right amount. Cook it better." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const varieties = [
  { slug: "broiler", name: "Broiler Chicken", note: "Whole, halves, breast, thighs, wings", from: 16000 },
  { slug: "local", name: "Local Chicken", note: "Whole dressed indigenous birds", from: 35000 },
  { slug: "edible-parts", name: "Edible Parts", note: "Liver, gizzards, hearts, feet", from: 8000 },
];
const reasons = [
  { icon: Scale, title: "Buy by weight", text: "From 250g up — pay only for what you need." },
  { icon: ShieldCheck, title: "Verified suppliers", text: "Clean dressing and cold storage." },
  { icon: ChefHat, title: "Cooking help", text: "Recipes matched to every cut." },
  { icon: Truck, title: "Collect or deliver", text: "Around Nabusugwe and nearby." },
];

function Index() {
  return (
    <>
      <section className="text-primary-foreground" style={{ backgroundImage: "var(--gradient-hero)" }}>
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="font-semibold text-highlight">Nabusugwe Trading Centre</p>
          <h1 className="mt-2 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-6xl">
            Chicken Your Way. <span className="text-accent">Cook It Better.</span>
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground hover:opacity-90">Shop Chicken</Link>
            <Link to="/kitchen" className="rounded-full border border-primary-foreground/40 px-6 py-3 font-bold hover:bg-primary-foreground/10">Get recipes</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-3xl font-bold text-primary">Our chicken</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {varieties.map((v) => (
            <Link key={v.name} to="/shop" search={{ category: v.slug }} className="rounded-xl border border-border bg-card p-6 transition hover:border-accent">
              <h3 className="font-display text-xl font-semibold">{v.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{v.note}</p>
              <p className="mt-4 font-bold text-accent">From {formatUGX(v.from)}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="bg-secondary">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 sm:grid-cols-4">
          {reasons.map((r) => (
            <div key={r.title}>
              <r.icon className="h-8 w-8 text-accent" />
              <h3 className="mt-2 font-display text-lg font-semibold text-primary">{r.title}</h3>
              <p className="text-sm text-muted-foreground">{r.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="rounded-2xl bg-primary p-8 text-primary-foreground sm:flex sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Need chicken in bulk?</h2>
            <p className="mt-1 opacity-85">Restaurants, schools and events — ask for a quote.</p>
          </div>
          <Link to="/bulk-orders" className="mt-4 inline-block rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground sm:mt-0">Request a quote</Link>
        </div>
      </section>
    </>
  );
}
