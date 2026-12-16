import { NextResponse } from "next/server";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
import { getPostById, uniqueSlug, slugify, type PostRow } from "@/server/posts";
import { removeUpload, saveUpload } from "@/server/files";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const auth = await requireOwner();
  if ("error" in auth) return auth.error;
  const id = Number((await params).id);
  const current = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as PostRow | undefined;
  if (!current) return NextResponse.json({ detail: "Not found." }, { status: 404 });

  const form = await req.formData();
  const updates: Record<string, string | number | null> = {};
  try {
    if (form.has("title")) {
      const title = String(form.get("title")).trim();
      if (!title) return NextResponse.json({ detail: "Title can't be empty." }, { status: 400 });
      updates.title = title;
    }
    if (form.has("slug")) {
      const requested = slugify(String(form.get("slug")) || String(updates.title ?? current.title));
      if (requested !== current.slug) updates.slug = uniqueSlug(requested, id);
    }
    if (form.has("author")) updates.author = String(form.get("author")).trim();
    if (form.has("meta_description")) {
      const meta = String(form.get("meta_description")).trim();
      if (meta.length > 320) return NextResponse.json({ detail: "Meta description is too long." }, { status: 400 });
      updates.meta_description = meta;
      updates.excerpt = meta;
    }
    if (form.has("body")) updates.body = String(form.get("body")).trim();
    if (form.has("is_published")) updates.is_published = form.get("is_published") === "true" ? 1 : 0;
    const cover = form.get("cover_image");
    if (cover instanceof File && cover.size) {
      await removeUpload(current.cover_image);
      updates.cover_image = await saveUpload(cover, "work");
    }
    if (form.get("remove_cover_image") === "true") {
      await removeUpload(current.cover_image);
      updates.cover_image = null;
    }
  } catch (e) {
    return NextResponse.json({ detail: e instanceof Error ? e.message : "Update failed." }, { status: 400 });
  }

  const keys = Object.keys(updates);
  if (keys.length) {
    db.prepare(`UPDATE posts SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = datetime('now') WHERE id = ?`).run(
      ...Object.values(updates),
      id,
    );
  }
  return NextResponse.json(getPostById(id));
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const auth = await requireOwner();
  if ("error" in auth) return auth.error;
  const id = Number((await params).id);
  const current = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as PostRow | undefined;
  if (!current) return NextResponse.json({ detail: "Not found." }, { status: 404 });
  await removeUpload(current.cover_image);
  db.prepare("DELETE FROM posts WHERE id = ?").run(id);
  return new NextResponse(null, { status: 204 });
}
