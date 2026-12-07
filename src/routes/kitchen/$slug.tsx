import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ArrowLeft, Check, Clock, ShoppingBasket, Users } from 'lucide-react';
import { foodSafety, getRecipe } from '@/features/kitchen/recipes';
import { pageClass } from '@/features/ordering/ui';

export const Route = createFileRoute('/kitchen/$slug')({
  loader: ({ params }) => { const recipe = getRecipe(params.slug); if (!recipe) throw notFound(); return recipe; },
  head: ({ loaderData: recipe }) => ({ meta: recipe ? [
    { title: `${recipe.title} | JAMOS Kitchen` }, { name: 'description', content: recipe.description },
    { property: 'og:title', content: `${recipe.title} | JAMOS Kitchen` }, { property: 'og:description', content: recipe.description },
    { property: 'og:type', content: 'article' }, { property: 'og:image', content: recipe.image },
    { name: 'twitter:card', content: 'summary_large_image' }, { name: 'twitter:image', content: recipe.image },
  ] : [{ title: 'Recipe | JAMOS Kitchen' }] }),
  component: RecipePage,
  notFoundComponent: () => <section className={pageClass}><h1 className="font-display text-3xl text-primary">Recipe not found</h1><Link to="/kitchen" className="mt-4 inline-block font-bold text-accent">Back to JAMOS Kitchen</Link></section>,
});

function RecipePage() {
  const recipe = Route.useLoaderData();
  return <article>
    <div className="relative min-h-[340px] bg-primary"><img src={recipe.image} alt={recipe.title} width={1200} height={800} className="absolute inset-0 h-full w-full object-cover opacity-35" /><div className="relative mx-auto flex min-h-[340px] max-w-5xl flex-col justify-end px-4 py-12 text-primary-foreground"><Link to="/kitchen" className="mb-auto inline-flex w-fit items-center gap-2 font-semibold"><ArrowLeft className="h-4 w-4" />All recipes</Link><p className="mt-10 font-semibold text-highlight">{recipe.category}</p><h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{recipe.title}</h1><p className="mt-3 max-w-2xl text-primary-foreground/90">{recipe.description}</p></div></div>
    <div className={`${pageClass} max-w-5xl`}>
      <dl className="grid grid-cols-2 gap-4 rounded-2xl bg-secondary p-5 sm:grid-cols-4"><div><dt className="text-sm text-muted-foreground">Servings</dt><dd className="mt-1 flex items-center gap-2 font-bold text-primary"><Users className="h-4 w-4" />{recipe.servings}</dd></div><div><dt className="text-sm text-muted-foreground">Preparation</dt><dd className="mt-1 flex items-center gap-2 font-bold text-primary"><Clock className="h-4 w-4" />{recipe.prepTime}</dd></div><div><dt className="text-sm text-muted-foreground">Cooking</dt><dd className="mt-1 font-bold text-primary">{recipe.cookTime}</dd></div><div><dt className="text-sm text-muted-foreground">Chicken</dt><dd className="mt-1 font-bold text-primary">{recipe.chickenQuantity}</dd></div></dl>
      <Link to="/shop/$slug" params={{ slug: recipe.productSlug }} search={{ quantity: recipe.quantity }} className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-primary p-5 text-primary-foreground"><span><span className="block text-sm text-highlight">Get chicken for this recipe</span><strong className="mt-1 block font-display text-xl">{recipe.productName} · {recipe.chickenQuantity}</strong></span><ShoppingBasket className="h-8 w-8 shrink-0 text-accent" /></Link>
      <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"><div><h2 className="font-display text-2xl font-bold text-primary">Ingredients</h2><ul className="mt-4 space-y-3">{recipe.ingredients.map(item => <li key={item} className="flex gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-accent" /><span>{item}</span></li>)}</ul><h2 className="mt-8 font-display text-2xl font-bold text-primary">Before you cook</h2><ol className="mt-4 list-decimal space-y-3 pl-5">{recipe.preparation.map(item => <li key={item}>{item}</li>)}</ol></div><div><h2 className="font-display text-2xl font-bold text-primary">Method</h2><ol className="mt-4 space-y-5">{recipe.steps.map((step, index) => <li key={step} className="flex gap-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground">{index + 1}</span><p className="pt-1">{step}</p></li>)}</ol></div></div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2"><section className="rounded-2xl bg-secondary p-6"><h2 className="font-display text-xl font-bold text-primary">Serve with</h2><p className="mt-3">{recipe.accompaniments.join(' · ')}</p><h2 className="mt-6 font-display text-xl font-bold text-primary">Cooking tips</h2><ul className="mt-3 list-disc space-y-2 pl-5">{recipe.tips.map(tip => <li key={tip}>{tip}</li>)}</ul></section><section className="rounded-2xl border border-border p-6"><h2 className="font-display text-xl font-bold text-primary">Food safety</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{foodSafety.map(item => <li key={item}>{item}</li>)}</ul></section></div>
    </div>
  </article>;
}
