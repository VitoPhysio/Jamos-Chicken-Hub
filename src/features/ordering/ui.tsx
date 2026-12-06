export const actionClass = 'inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground disabled:opacity-50';
export const inputClass = 'mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2.5';
export const pageClass = 'mx-auto max-w-5xl px-4 py-10';
export function pageHead(title: string, description: string) { return { meta: [{ title: `${title} | Jamos Chicken Hub` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | Jamos Chicken Hub` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }; }
export function Failure({ error }: { error: unknown }) { return <p role="alert" className="my-4 rounded-lg border border-destructive/30 p-3 text-destructive">{error instanceof Error ? error.message : 'Please try again.'}</p>; }
export function Status({ value }: { value: string }) { return <span className="inline-block rounded-full bg-secondary px-3 py-1 text-sm font-bold capitalize text-primary">{value.replaceAll('_', ' ')}</span>; }
