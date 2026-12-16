// Pure text helpers for blog posts. Safe to import from client and server code.

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "post"
  );
}

export function readingMinutes(body: string) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** Meta description: the author's text if set, otherwise the start of the article. */
export function seoDescription(post: { meta_description: string; excerpt: string; body: string }) {
  const source = post.meta_description || post.excerpt || post.body.replace(/[#*_>\-\[\]!()]/g, " ");
  const clean = source.replace(/\s+/g, " ").trim();
  return clean.length > 160 ? clean.slice(0, 157).replace(/\s+\S*$/, "") + "…" : clean;
}

// ---- Body format -------------------------------------------------------
// Blank lines separate blocks. Supported block starts:
//   ## Heading      ### Subheading      > quote      - bullet      1. numbered
//   ![alt text](https://…)  on its own line = image
// Inline: **bold**, *italic*, [link text](https://…)

export type Inline = { kind: "text" | "strong" | "em" | "link"; value: string; href?: string };
export type Block =
  | { type: "h2" | "h3" | "p" | "quote"; inline: Inline[] }
  | { type: "ul" | "ol"; items: Inline[][] }
  | { type: "image"; src: string; alt: string };

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ kind: "text", value: text.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ kind: "strong", value: m[1] });
    else if (m[2] !== undefined) out.push({ kind: "em", value: m[2] });
    else out.push({ kind: "link", value: m[3], href: m[4] });
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ kind: "text", value: text.slice(last) });
  return out;
}

export function parseBody(body: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of body.replace(/\r/g, "").split(/\n\s*\n/)) {
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    const first = lines[0];
    const img = first.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)$/);
    if (img) {
      blocks.push({ type: "image", alt: img[1], src: img[2] });
      continue;
    }
    if (first.startsWith("### ")) {
      blocks.push({ type: "h3", inline: parseInline(first.slice(4)) });
      if (lines.length > 1) blocks.push({ type: "p", inline: parseInline(lines.slice(1).join(" ")) });
    } else if (first.startsWith("## ")) {
      blocks.push({ type: "h2", inline: parseInline(first.slice(3)) });
      if (lines.length > 1) blocks.push({ type: "p", inline: parseInline(lines.slice(1).join(" ")) });
    } else if (lines.every((l) => l.startsWith("- "))) {
      blocks.push({ type: "ul", items: lines.map((l) => parseInline(l.slice(2))) });
    } else if (lines.every((l) => /^\d+\.\s/.test(l))) {
      blocks.push({ type: "ol", items: lines.map((l) => parseInline(l.replace(/^\d+\.\s/, ""))) });
    } else if (lines.every((l) => l.startsWith("> "))) {
      blocks.push({ type: "quote", inline: parseInline(lines.map((l) => l.slice(2)).join(" ")) });
    } else {
      blocks.push({ type: "p", inline: parseInline(lines.join(" ")) });
    }
  }
  return blocks;
}
