import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type UploadKind = "work" | "reels" | "portfolio";

const LIMITS: Record<UploadKind, { maxBytes: number; types: RegExp }> = {
  work: { maxBytes: 15 * 1024 * 1024, types: /^image\// },
  reels: { maxBytes: 300 * 1024 * 1024, types: /^video\/(mp4|quicktime|webm)$/ },
  portfolio: { maxBytes: 50 * 1024 * 1024, types: /^(application\/pdf|image\/)/ },
};

const EXT_TYPES: Record<string, string> = {
  ".mp4": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm",
  ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".gif": "image/gif", ".webp": "image/webp",
};

/** Browsers usually send a MIME type; fall back to the file extension when it is generic. */
function detectType(file: File): string {
  if (file.type && file.type !== "application/octet-stream") return file.type;
  return EXT_TYPES[path.extname(file.name).toLowerCase()] ?? file.type;
}

/** Saves an uploaded File to public/uploads and returns its public URL path. */
export async function saveUpload(file: File, kind: UploadKind): Promise<string> {
  const rule = LIMITS[kind];
  const type = detectType(file);
  if (!rule.types.test(type)) throw new Error(`Unsupported file type for ${kind}: ${type || "unknown"}`);
  if (file.size > rule.maxBytes) throw new Error(`File too large for ${kind} (max ${Math.round(rule.maxBytes / 1048576)} MB)`);
  const ext = path.extname(file.name).toLowerCase().replace(/[^.a-z0-9]/g, "") || "";
  const name = `${randomUUID()}${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", kind);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${kind}/${name}`;
}

/** Deletes a stored upload given its public path. Ignores missing files. */
export async function removeUpload(publicPath: string | null) {
  if (!publicPath?.startsWith("/uploads/")) return;
  const full = path.join(process.cwd(), "public", publicPath);
  await unlink(full).catch(() => {});
}
