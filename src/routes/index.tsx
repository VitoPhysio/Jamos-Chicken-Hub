import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChefHat, Scale, Truck, ShieldCheck } from "lucide-react";
import { formatUGX } from "../features/catalog/pricing";
import { categoriesQuery, productsQuery } from "../features/catalog/queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(categoriesQuery()), context.queryClient.ensureQueryData(productsQuery())]),
  head: () => ({
    meta: [
      { title: "Jamos Chicken Hub | Broilers, Kuroilers & Local Chicken" },
      { name: "description", content: "Buy broiler, Kuroiler, local chicken and edible parts in the exact amount you need, with cooking guidance." },
      { property: "og:title", content: "Jamos Chicken Hub | Chicken Your Way" },
      { property: "og:description", content: "Choose broilers, Kuroilers, local chicken and cuts. Buy the right amount. Cook it better." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const reasons = [
  { icon: Scale, title: "Buy by weight", text: "From 250g up — pay only for what you need." },
  { icon: ShieldCheck, title: "Verified suppliers", text: "Clean dressing and cold storage." },
  { icon: ChefHat, title: "Cooking help", text: "Recipes matched to every cut." },
  { icon: Truck, title: "Collect or deliver", text: "Around Nabusugwe and nearby." },
];

function Index() {
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const { data: products } = useSuspenseQuery(productsQuery());
  return (
    <>
      <section className="text-primary-foreground" style={{ backgroundImage: "var(--gradient-hero)" }}>
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="font-semibold text-highlight">Nabusugwe Trading Centre</p>
          <h1 className="mt-2 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-6xl">Chicken Your Way. <span className="text-accent">Cook It Better.</span></h1>
          <p className="mt-5 max-w-xl text-lg text-primary-foreground/85">Broilers, Kuroilers, local chicken and fresh cuts — in the amount that suits your meal.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground hover:opacity-90">Shop Chicken</Link>
            <Link to="/kitchen" className="rounded-full border border-primary-foreground/40 px-6 py-3 font-bold hover:bg-primary-foreground/10">Get recipes</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-display text-3xl font-bold text-primary">Our chicken</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(category => {
            const prices = products.filter(product => product.categories?.slug === category.slug).map(product => product.price);
            const from = prices.length ? Math.min(...prices) : null;
            return <Link key={category.id} to="/shop" search={{ category: category.slug }} className="rounded-xl border border-border bg-card p-6 transition hover:border-accent">
              <h3 className="font-display text-xl font-semibold">{category.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
              {from !== null && <p className="mt-4 font-bold text-accent">From {formatUGX(from)}</p>}
            </Link>;
          })}
        </div>
        <aside className="mt-6 rounded-2xl bg-secondary p-6"><h3 className="font-display text-2xl font-bold text-primary">Why choose Kuroiler?</h3><p className="mt-2 max-w-3xl text-muted-foreground">Kuroilers are hardy, dual-purpose chickens raised for both meat and eggs. Their firmer texture suits stews, grilling and slow-cooked dishes. Uganda’s NARO describes them as suitable for low-input and semi-intensive production.</p><Link to="/shop" search={{ category: 'kuroiler' }} className="mt-4 inline-block font-bold text-accent">Shop Kuroilers →</Link></aside>
      </section>
      <section className="bg-secondary"><div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 sm:grid-cols-4">{reasons.map(reason => <div key={reason.title}><reason.icon className="h-8 w-8 text-accent" /><h3 className="mt-2 font-display text-lg font-semibold text-primary">{reason.title}</h3><p className="text-sm text-muted-foreground">{reason.text}</p></div>)}</div></section>
      <section className="mx-auto max-w-6xl px-4 py-14"><div className="rounded-2xl bg-primary p-8 text-primary-foreground sm:flex sm:items-center sm:justify-between"><div><h2 className="font-display text-2xl font-bold">Need chicken in bulk?</h2><p className="mt-1 opacity-85">Restaurants, schools and events — ask for a quote.</p></div><Link to="/bulk-orders" className="mt-4 inline-block rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground sm:mt-0">Request a quote</Link></div></section>
    </>
  );
}
