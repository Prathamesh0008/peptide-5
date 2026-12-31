import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export function PolicyView({ crumb, title, subtitle, sections }: { crumb: string; title: string; subtitle: string; sections: { heading: string; body: string }[] }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Breadcrumbs items={[{ label: crumb }]} />
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">Draft Document</p>
      <h1 className="mt-2 font-serif text-5xl text-indigo">{title}</h1>
      <p className="mt-1 text-base text-ink-muted">{subtitle}</p>
      <div className="mt-8 divide-y divide-rule border-y border-rule">
        {sections.map((s) => (
          <section key={s.heading} className="py-6">
            <h2 className="font-serif text-2xl text-indigo">{s.heading}</h2>
            <p className="mt-2 text-base leading-relaxed text-ink-muted">{s.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
