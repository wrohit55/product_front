import { NextResponse } from "next/server";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
import { listPosts, getPostById, uniqueSlug, slugify } from "@/server/posts";
import { saveUpload } from "@/server/files";

export async function GET() {
  const auth = await requireOwner();
  if ("error" in auth) return auth.error;
  return NextResponse.json(listPosts({ publishedOnly: false }));
}

export async function POST(req: Request) {
  const auth = await requireOwner();
  if ("error" in auth) return auth.error;
  const form = await req.formData();
  const title = String(form.get("title") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const meta = String(form.get("meta_description") ?? "").trim();
  if (!title) return NextResponse.json({ detail: "Add a title." }, { status: 400 });
  if (!body) return NextResponse.json({ detail: "Write the article body." }, { status: 400 });
  if (meta.length > 320) return NextResponse.json({ detail: "Meta description is too long (aim for 120–160)." }, { status: 400 });
  try {
    const cover = form.get("cover_image");
    const coverPath = cover instanceof File && cover.size ? await saveUpload(cover, "work") : null;
    const requestedSlug = String(form.get("slug") ?? "").trim();
    const slug = uniqueSlug(requestedSlug ? slugify(requestedSlug) : title);
    const published = form.get("is_published") === "true";
    const info = db
      .prepare(
        `INSERT INTO posts (slug, title, excerpt, body, cover_image, is_published, published_at, author, meta_description, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, datetime('now'), ?, ?, datetime('now'))`,
      )
      .run(slug, title, meta, body, coverPath, published ? 1 : 0, String(form.get("author") ?? "").trim(), meta);
    return NextResponse.json(getPostById(Number(info.lastInsertRowid)), { status: 201 });
  } catch (e) {
    return NextResponse.json({ detail: e instanceof Error ? e.message : "Could not save post." }, { status: 400 });
  }
}
