import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { categoriesQuery, productsQuery } from "../../features/catalog/queries";
import { ProductCard } from "../../features/catalog/ProductCard";

export const Route = createFileRoute("/shop/")({
  validateSearch: (s: Record<string, unknown>): { category?: string } => (typeof s["category"] === "string" ? { category: s["category"] } : {}),
  loaderDeps: ({ search }) => ({ category: search.category }),
  loader: ({ context, deps }) =>
    Promise.all([context.queryClient.ensureQueryData(categoriesQuery()), context.queryClient.ensureQueryData(productsQuery(deps.category))]),
  head: () => ({
    meta: [
      { title: "Shop Broilers, Kuroilers & Local Chicken | JAMOS" },
      { name: "description", content: "Broiler, Kuroiler, local chicken and edible parts — buy by weight, whole bird or pack." },
      { property: "og:title", content: "Shop Chicken | Jamos Chicken Hub" },
      { property: "og:description", content: "Buy chicken in the exact amount you need." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Shop,
  errorComponent: () => <p className="p-10 text-center">The shop couldn't load. Please refresh.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Not found.</p>,
});

function Shop() {
  const { category } = Route.useSearch();
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const { data: products } = useSuspenseQuery(productsQuery(category));
  const pill = (active: boolean) => `shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold ${active ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground"}`;
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold text-primary">Shop Chicken</h1>
      <p className="mt-2 text-muted-foreground">Buy by weight, whole bird or pack — you choose the amount.</p>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        <Link to="/shop" className={pill(!category)}>All</Link>
        {cats.map((c) => <Link key={c.id} to="/shop" search={{ category: c.slug }} className={pill(category === c.slug)}>{c.name}</Link>)}
      </div>
      {products.length === 0 ? (
        <p className="mt-10 text-center text-muted-foreground">No products in this category yet.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      )}
    </section>
  );
}
