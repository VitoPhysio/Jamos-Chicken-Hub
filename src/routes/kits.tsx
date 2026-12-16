import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChefHat, CookingPot, Package, ClipboardList } from 'lucide-react';
import { kitConcepts } from '@/features/kits/concepts';
import { getRecipe } from '@/features/kitchen/recipes';
import { formatUGX } from '@/features/catalog/pricing';

export const Route = createFileRoute("/kits")({
  head: () => ({
    meta: [
      { title: "Chicken Kits | Jamos Chicken Hub" },
      { name: "description", content: "Explore planned JAMOS Chicken Kits: chicken, measured ingredients and cooking instructions. Not yet available to order." },
      { property: "og:title", content: "Chicken Kits | Jamos Chicken Hub" },
      { property: "og:description", content: "Five meal-kit ideas for cooking chicken your way. Explore the recipes while kits are being prepared for a future launch." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChickenKits,
});

function ChickenKits() {
  return <>
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 px-3 py-1 text-sm font-semibold text-highlight"><Package className="h-4 w-4" aria-hidden="true" /> Planned for a future launch</span>
          <h1 className="mt-5 font-display text-4xl font-bold sm:text-5xl">Chicken Kits.<br />Less prep. More flavour.</h1>
          <p className="mt-5 max-w-xl text-primary-foreground/85">Your chicken, measured ingredients and clear cooking instructions — brought together to make a good meal easier.</p>
          <p className="mt-4 text-sm text-primary-foreground/85">Suggested packs and prices below are draft estimates, not confirmed offers. Ordering opens after JAMOS verifies the final specifications and actual stock.</p>
          <Link to="/kitchen" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 font-bold text-accent-foreground">Explore recipes today <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
        <div className="rounded-2xl border border-primary-foreground/20 bg-primary-foreground/5 p-6 sm:p-8">
          <ChefHat className="h-12 w-12 text-highlight" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-semibold">One kit. A meal you make.</h2>
          <ol className="mt-5 space-y-5">
            {[
              ['01', 'Chicken for your dish', 'A clearly labelled cut and quantity.'],
              ['02', 'Measured ingredients', 'A confirmed ingredient list for each kit.'],
              ['03', 'Cook-it-better guidance', 'Step-by-step instructions and storage information.'],
            ].map(([number, title, text]) => <li key={number} className="flex gap-4"><span className="font-display text-xl font-bold text-highlight">{number}</span><div><p className="font-bold">{title}</p><p className="mt-1 text-sm text-primary-foreground/80">{text}</p></div></li>)}
          </ol>
        </div>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-widest text-accent">The planned collection</p>
      <h2 className="mt-2 font-display text-3xl font-bold text-primary">What would you like to cook?</h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">Explore five ideas from our original kit plans. Open a card for recipe inspiration; suggested contents, sizes and prices are included for review. These are estimates, not researched market prices or confirmed stock.</p>
      <div className="mt-8 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {kitConcepts.map(kit => {
          const recipe = getRecipe(kit.recipeSlug);
          return <article key={kit.recipeSlug} className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="relative aspect-[4/3] bg-muted">{recipe ? <img src={recipe.image} alt={`${kit.name} meal`} width={600} height={450} loading="lazy" className="h-full w-full object-cover" /> : <CookingPot className="m-auto h-8 w-8 text-primary" aria-hidden="true" />}<span className="absolute right-3 top-3 rounded-full bg-background px-3 py-1 text-xs font-bold text-primary">Planned · Not on sale</span></div>
            <div className="p-5"><p className="text-xs font-bold uppercase tracking-wider text-accent">{kit.occasion}</p><h3 className="mt-2 font-display text-2xl font-semibold text-primary">{kit.name}</h3><p className="mt-3 text-sm text-muted-foreground">{kit.description}</p>
              <div className="mt-4 rounded-xl bg-secondary p-3 text-sm"><p className="font-bold text-primary">Suggested price: {formatUGX(kit.suggestedPrice)}</p><p className="mt-1">{kit.suggestedSize}</p><p className="mt-2 text-xs text-muted-foreground">Draft estimate · Stock not yet verified</p></div>
              <details className="mt-5 border-t border-border pt-4"><summary className="cursor-pointer font-semibold text-primary">Explore this kit idea</summary><div className="mt-4 text-sm">
                <p className="font-bold">Suggested pack contents — subject to confirmation</p><p className="mt-2 text-muted-foreground">{kit.suggestedContents}. Cooking oil, salt and accompaniments supplied by the customer.</p><p className="mt-4 font-bold">Recipe inspiration, not confirmed kit contents</p>
                <p className="mt-2 text-muted-foreground">{recipe?.chickenQuantity}. This is the recipe quantity only; the final kit size may differ.</p>
                <p className="mt-4 font-bold">Ingredients used in the recipe</p><ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">{recipe?.ingredients.map(ingredient => <li key={ingredient}>{ingredient}</li>)}</ul>
                <p className="mt-4 text-muted-foreground">Allergen review pending: supplier spice blends and coconut milk must be checked for allergens and cross-contact. No allergen-free claim is made. Final pack labels, use-by dates and cold-chain arrangements must be verified before sale.</p>
                <Link to="/kitchen/$slug" params={{ slug: kit.recipeSlug }} className="mt-4 inline-flex items-center gap-2 font-bold text-accent">Read the full recipe <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </div></details>
            </div>
          </article>;
        })}
        <aside className="rounded-2xl border border-dashed border-border bg-secondary/40 p-6"><ClipboardList className="h-8 w-8 text-accent" aria-hidden="true" /><h3 className="mt-4 font-display text-2xl font-semibold text-primary">Cook it yourself today</h3><p className="mt-3 text-sm text-muted-foreground">You do not need to wait for the kits. Follow a JAMOS Kitchen recipe and buy broiler, Kuroiler or local chicken separately from our shop.</p><Link to="/shop" className="mt-5 inline-flex items-center gap-2 font-bold text-accent">Shop chicken <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></aside>
      </div>
    </section>
    <section className="border-t border-border bg-secondary/50"><div className="mx-auto max-w-6xl px-4 py-8"><h2 className="font-display text-2xl font-semibold text-primary">Before the first kit goes on sale</h2><p className="mt-3 max-w-3xl text-muted-foreground">JAMOS will confirm supply, pack sizes, ingredients, prices and safe storage instructions. Kit ordering is paused until then. For current chicken purchases, use the shop.</p><p className="mt-3 max-w-3xl text-sm text-muted-foreground">General raw-poultry guidance: refrigerate at 4°C or below and use within 1–2 days, or freeze. Keep raw chicken separate from other ingredients; follow the final pack’s use-by label. This is general guidance, not a validated shelf life for these kits. <a href="https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts" target="_blank" rel="noreferrer" className="font-semibold text-accent underline">FoodSafety.gov storage guidance</a></p></div></section>
  </>;
}
