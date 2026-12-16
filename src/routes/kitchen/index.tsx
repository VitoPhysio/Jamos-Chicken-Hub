import { createFileRoute, Link } from '@tanstack/react-router';
import { Clock, Users } from 'lucide-react';
import { recipes } from '@/features/kitchen/recipes';

export const Route = createFileRoute('/kitchen/')({
  head: () => ({ meta: [
    { title: 'JAMOS Kitchen | Recipes & Cooking Guidance' },
    { name: 'description', content: 'Practical Ugandan chicken recipes with exact ingredients, cooking steps and links to the chicken you need.' },
    { property: 'og:title', content: 'JAMOS Kitchen | Recipes & Cooking Guidance' },
    { property: 'og:description', content: 'Cook it better with practical chicken recipes from JAMOS Chicken Hub.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Kitchen,
});

function Kitchen() {
  return <>
    <section className="bg-primary text-primary-foreground"><div className="mx-auto max-w-6xl px-4 py-14"><p className="font-semibold text-highlight">JAMOS Kitchen</p><h1 className="mt-2 max-w-2xl font-display text-4xl font-bold sm:text-5xl">Good chicken deserves a great meal.</h1><p className="mt-4 max-w-2xl text-primary-foreground/85">Straightforward recipes, exact measurements and food-safety guidance for your kitchen. Choose broiler for tender everyday meals, Kuroiler for a firm dual-purpose bird, or local chicken for slow-cooked flavour.</p></div></section>
    <section className="mx-auto max-w-6xl px-4 py-12"><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{recipes.map(recipe => <Link key={recipe.slug} to="/kitchen/$slug" params={{ slug: recipe.slug }} className="group overflow-hidden rounded-2xl border border-border bg-card"><div className="aspect-[4/3] overflow-hidden bg-muted"><img src={recipe.image} alt={recipe.title} width={600} height={450} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /></div><div className="p-5"><p className="text-xs font-bold uppercase tracking-wider text-accent">{recipe.category}</p><h2 className="mt-2 font-display text-2xl font-semibold text-primary">{recipe.title}</h2><p className="mt-2 text-sm text-muted-foreground">{recipe.description}</p><div className="mt-4 flex gap-4 text-sm"><span className="inline-flex items-center gap-1"><Clock className="h-4 w-4 text-accent" />{recipe.cookTime}</span><span className="inline-flex items-center gap-1"><Users className="h-4 w-4 text-accent" />{recipe.servings} servings</span></div><span className="mt-4 inline-block font-bold text-accent">View recipe →</span></div></Link>)}</div></section>
  </>;
}
