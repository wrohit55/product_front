import type { Block, Inline } from "@/lib/blog-format";

function Segments({ items }: { items: Inline[] }) {
  return (
    <>
      {items.map((s, i) => {
        if (s.kind === "strong") return <strong key={i} className="font-semibold text-foreground">{s.value}</strong>;
        if (s.kind === "em") return <em key={i}>{s.value}</em>;
        if (s.kind === "link") {
          const external = s.href?.startsWith("http");
          return (
            <a key={i} href={s.href} className="font-medium text-primary underline underline-offset-4"
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {s.value}
            </a>
          );
        }
        return <span key={i}>{s.value}</span>;
      })}
    </>
  );
}

export function ArticleBody({ blocks, title }: { blocks: Block[]; title: string }) {
  return (
    <div className="space-y-6 text-lg leading-relaxed text-foreground/90">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return <h2 key={i} className="pt-6 text-2xl font-bold tracking-tight md:text-3xl">{<Segments items={b.inline} />}</h2>;
          case "h3":
            return <h3 key={i} className="pt-4 text-xl font-semibold">{<Segments items={b.inline} />}</h3>;
          case "quote":
            return (
              <blockquote key={i} className="border-l-4 border-primary bg-accent/40 px-6 py-4 italic text-foreground/80">
                <Segments items={b.inline} />
              </blockquote>
            );
          case "ul":
            return (
              <ul key={i} className="list-disc space-y-2 pl-6 marker:text-primary">
                {b.items.map((it, j) => <li key={j}><Segments items={it} /></li>)}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-primary">
                {b.items.map((it, j) => <li key={j}><Segments items={it} /></li>)}
              </ol>
            );
          case "image":
            return (
              <figure key={i} className="my-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.src} alt={b.alt || title} loading="lazy" className="w-full rounded-2xl" />
                {b.alt && <figcaption className="mt-2 text-center text-sm text-muted-foreground">{b.alt}</figcaption>}
              </figure>
            );
          default:
            return <p key={i}><Segments items={b.inline} /></p>;
        }
      })}
    </div>
  );
}
