import { NextResponse } from "next/server";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
import { listProjects, getProject, CATEGORY_LABELS } from "@/server/projects";
import { saveUpload } from "@/server/files";
import { addReels, formFiles } from "@/server/reels";

export async function GET() {
  const auth = await requireOwner();
  if ("error" in auth) return auth.error;
  return NextResponse.json(listProjects({ publishedOnly: false }));
}

export async function POST(req: Request) {
  const auth = await requireOwner();
  if ("error" in auth) return auth.error;

  const form = await req.formData();
  const text = (k: string) => String(form.get(k) ?? "").trim();
  const errors: Record<string, string> = {};
  if (!text("client_name")) errors.client_name = "Required";
  if (!text("title")) errors.title = "Required";
  if (!text("summary")) errors.summary = "Required";
  if (!CATEGORY_LABELS[text("category")]) errors.category = "Pick a category";
  if (Object.keys(errors).length) return NextResponse.json(errors, { status: 400 });

  try {
    const cover = form.get("cover_image");
    const reelFiles = formFiles(form, "reel_video");
    const portfolio = form.get("portfolio_file");
    const coverPath = cover instanceof File && cover.size ? await saveUpload(cover, "work") : null;
    const portfolioPath = portfolio instanceof File && portfolio.size ? await saveUpload(portfolio, "portfolio") : null;

    const info = db
      .prepare(
        `INSERT INTO projects (client_name, client_industry, title, category, summary, result, tags,
          project_url, year, cover_image, portfolio_file, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        text("client_name"),
        text("client_industry"),
        text("title"),
        text("category"),
        text("summary"),
        text("result"),
        text("tags"),
        text("project_url"),
        Number(text("year")) || new Date().getFullYear(),
        coverPath,
        portfolioPath,
        form.get("is_published") === "false" ? 0 : 1,
      );
    const id = Number(info.lastInsertRowid);
    await addReels(id, reelFiles);
    return NextResponse.json(getProject(id), { status: 201 });
  } catch (e) {
    return NextResponse.json({ detail: e instanceof Error ? e.message : "Upload failed." }, { status: 400 });
  }
}
