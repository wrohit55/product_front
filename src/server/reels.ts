import { db } from "./db";
import { removeUpload, saveUpload } from "./files";

export type ReelRow = { id: number; project_id: number; video: string };

/** All reels, grouped by project id, in upload order. */
export function reelsByProject(): Map<number, ReelRow[]> {
  const rows = db
    .prepare("SELECT id, project_id, video FROM reels ORDER BY sort_order ASC, id ASC")
    .all() as unknown as ReelRow[];
  const map = new Map<number, ReelRow[]>();
  for (const r of rows) {
    const list = map.get(r.project_id) ?? [];
    list.push(r);
    map.set(r.project_id, list);
  }
  return map;
}

export function reelsForProject(projectId: number): ReelRow[] {
  return db
    .prepare("SELECT id, project_id, video FROM reels WHERE project_id = ? ORDER BY sort_order ASC, id ASC")
    .all(projectId) as unknown as ReelRow[];
}

/** Saves each video and attaches it to the project. Files saved before an error are kept. */
export async function addReels(projectId: number, files: File[]) {
  const insert = db.prepare("INSERT INTO reels (project_id, video) VALUES (?, ?)");
  for (const f of files) {
    if (!f.size) continue;
    const video = await saveUpload(f, "reels");
    insert.run(projectId, video);
  }
}

/** Deletes one reel and its video file. Returns false when it does not exist. */
export async function deleteReel(id: number): Promise<boolean> {
  const row = db.prepare("SELECT video FROM reels WHERE id = ?").get(id) as { video: string } | undefined;
  if (!row) return false;
  await removeUpload(row.video);
  db.prepare("DELETE FROM reels WHERE id = ?").run(id);
  return true;
}

/** Deletes every reel of a project and their video files. */
export async function deleteProjectReels(projectId: number) {
  for (const r of reelsForProject(projectId)) await removeUpload(r.video);
  db.prepare("DELETE FROM reels WHERE project_id = ?").run(projectId);
}

/** Collects the uploaded video files from a form field that may hold several. */
export function formFiles(form: FormData, field: string): File[] {
  return form.getAll(field).filter((f): f is File => f instanceof File && f.size > 0);
}
