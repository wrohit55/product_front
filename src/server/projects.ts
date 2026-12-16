import { db } from "./db";
import { reelsByProject, reelsForProject, type ReelRow } from "./reels";

export type ProjectRow = {
  id: number;
  client_name: string;
  client_industry: string;
  title: string;
  category: string;
  summary: string;
  result: string;
  tags: string;
  project_url: string;
  year: number;
  cover_image: string | null;
  reel_video: string | null;
  portfolio_file: string | null;
  is_published: number;
  sort_order: number;
};

export const CATEGORY_LABELS: Record<string, string> = {
  seo: "SEO / AEO / GEO",
  social: "Social Media",
  ads: "Paid Ads",
  web: "Web & Software",
  brand: "Branding & Design",
};

export function toApi(p: ProjectRow, reels: ReelRow[]) {
  return {
    ...p,
    category_label: CATEGORY_LABELS[p.category] ?? p.category,
    tags: p.tags.split(",").map((t) => t.trim()).filter(Boolean),
    is_published: !!p.is_published,
    reels: reels.map((r) => ({ id: r.id, video: r.video })),
    // First reel, kept for places that show a single video.
    reel_video: reels[0]?.video ?? null,
  };
}

export function listProjects({ publishedOnly }: { publishedOnly: boolean }) {
  const rows = db
    .prepare(
      `SELECT * FROM projects ${publishedOnly ? "WHERE is_published = 1" : ""}
       ORDER BY sort_order ASC, id DESC`,
    )
    .all() as unknown as ProjectRow[];
  const reels = reelsByProject();
  return rows.map((r) => toApi(r, reels.get(r.id) ?? []));
}

export function getProject(id: number) {
  const row = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as ProjectRow | undefined;
  return row ? toApi(row, reelsForProject(id)) : null;
}
