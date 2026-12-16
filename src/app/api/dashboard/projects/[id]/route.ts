import { NextResponse } from "next/server";
import { requireOwner } from "@/server/auth";
import { db } from "@/server/db";
import { getProject, type ProjectRow } from "@/server/projects";
import { removeUpload, saveUpload } from "@/server/files";
import { addReels, deleteProjectReels, formFiles } from "@/server/reels";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const auth = await requireOwner();
  if ("error" in auth) return auth.error;
  const id = Number((await params).id);
  const current = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as ProjectRow | undefined;
  if (!current) return NextResponse.json({ detail: "Not found." }, { status: 404 });

  const updates: Record<string, string | number | null> = {};
  const ct = req.headers.get("content-type") ?? "";
  try {
    if (ct.includes("multipart/form-data")) {
      const form = await req.formData();
      for (const field of ["cover_image", "portfolio_file"] as const) {
        const f = form.get(field);
        if (f instanceof File && f.size) {
          await removeUpload(current[field]);
          updates[field] = await saveUpload(f, field === "cover_image" ? "work" : "portfolio");
        }
      }
      // Reels are added alongside the existing ones, never replaced.
      await addReels(id, formFiles(form, "reel_video"));
      if (form.get("remove_reel_video") === "true") await deleteProjectReels(id);
      for (const field of ["client_name", "client_industry", "title", "category", "summary", "result", "tags", "project_url", "year"]) {
        if (form.has(field)) updates[field] = String(form.get(field) ?? "");
      }
      // Remove an attached file without uploading a replacement.
      for (const field of ["cover_image", "portfolio_file"] as const) {
        if (form.get(`remove_${field}`) === "true") {
          await removeUpload(current[field]);
          updates[field] = null;
        }
      }
      if (form.has("is_published")) updates.is_published = form.get("is_published") === "true" ? 1 : 0;
    } else {
      const body = await req.json();
      for (const k of ["client_name", "client_industry", "title", "category", "summary", "result", "tags", "project_url", "year"]) {
        if (k in body) updates[k] = String(body[k]);
      }
      if ("is_published" in body) updates.is_published = body.is_published ? 1 : 0;
    }
  } catch (e) {
    return NextResponse.json({ detail: e instanceof Error ? e.message : "Update failed." }, { status: 400 });
  }

  const keys = Object.keys(updates);
  if (keys.length) {
    const sets = keys.map((k) => `${k} = ?`).join(", ");
    db.prepare(`UPDATE projects SET ${sets} WHERE id = ?`).run(...Object.values(updates), id);
  }
  return NextResponse.json(getProject(id));
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const auth = await requireOwner();
  if ("error" in auth) return auth.error;
  const id = Number((await params).id);
  const current = db.prepare("SELECT * FROM projects WHERE id = ?").get(id) as ProjectRow | undefined;
  if (!current) return NextResponse.json({ detail: "Not found." }, { status: 404 });
  await removeUpload(current.cover_image);
  await deleteProjectReels(id);
  await removeUpload(current.portfolio_file);
  db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  return new NextResponse(null, { status: 204 });
}
