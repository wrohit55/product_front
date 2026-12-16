import { db } from "./db";
import { readingMinutes, seoDescription, slugify } from "@/lib/blog-format";

export { parseBody, parseInline, readingMinutes, seoDescription, slugify } from "@/lib/blog-format";
export type { Block, Inline } from "@/lib/blog-format";

export type PostRow = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_image: string | null;
  is_published: number;
  published_at: string;
  author: string;
  meta_description: string;
  updated_at: string;
};

/** A slug that no other post uses (appends -2, -3 … if needed). */
export function uniqueSlug(base: string, ignoreId?: number): string {
  const root = slugify(base);
  let slug = root;
  let n = 2;
  while (db.prepare("SELECT id FROM posts WHERE slug = ? AND id IS NOT ?").get(slug, ignoreId ?? null)) {
    slug = `${root}-${n++}`;
  }
  return slug;
}


export function toApi(p: PostRow) {
  return { ...p, is_published: !!p.is_published, reading_minutes: readingMinutes(p.body), seo_description: seoDescription(p) };
}

export function listPosts({ publishedOnly }: { publishedOnly: boolean }) {
  const rows = db
    .prepare(`SELECT * FROM posts ${publishedOnly ? "WHERE is_published = 1" : ""} ORDER BY published_at DESC, id DESC`)
    .all() as unknown as PostRow[];
  return rows.map(toApi);
}

export function getPostBySlug(slug: string, publishedOnly = true) {
  const row = db
    .prepare(`SELECT * FROM posts WHERE slug = ? ${publishedOnly ? "AND is_published = 1" : ""}`)
    .get(slug) as PostRow | undefined;
  return row ? toApi(row) : null;
}

export function getPostById(id: number) {
  const row = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as PostRow | undefined;
  return row ? toApi(row) : null;
}
