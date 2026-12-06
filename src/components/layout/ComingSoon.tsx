export function PageShell({ title, intro, phase }: { title: string; intro: string; phase: string }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="font-display text-4xl font-bold text-primary">{title}</h1>
      <p className="mt-4 text-muted-foreground">{intro}</p>
      <p className="mt-6 inline-block rounded-full bg-secondary px-4 py-1 text-sm font-semibold text-secondary-foreground">Arriving in {phase}</p>
    </section>
  );
}
