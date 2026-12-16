/**
 * Uploads reels to a project one file at a time, so a batch of large videos
 * never goes up in a single huge request and one failure doesn't sink the rest.
 */
export async function uploadReels(
  projectId: number | string,
  files: File[],
  onProgress?: (done: number, total: number, current: File) => void,
): Promise<{ uploaded: number; failed: { name: string; reason: string }[] }> {
  const failed: { name: string; reason: string }[] = [];
  let uploaded = 0;
  for (const [i, file] of files.entries()) {
    onProgress?.(i, files.length, file);
    const data = new FormData();
    data.set("reel_video", file);
    try {
      const res = await fetch(`/api/dashboard/projects/${projectId}`, { method: "PATCH", body: data });
      if (res.ok) {
        uploaded++;
      } else {
        const body = await res.json().catch(() => ({}));
        failed.push({ name: file.name, reason: body.detail ?? `error ${res.status}` });
      }
    } catch {
      failed.push({ name: file.name, reason: "connection to the server dropped" });
    }
  }
  return { uploaded, failed };
}

/** A one-line summary of an upload batch for the user. */
export function describeReelUpload(r: { uploaded: number; failed: { name: string; reason: string }[] }) {
  const ok = r.uploaded ? `${r.uploaded} reel${r.uploaded === 1 ? "" : "s"} uploaded.` : "";
  const bad = r.failed.map((f) => `${f.name}: ${f.reason}`).join(" · ");
  return [ok, bad && `Failed: ${bad}`].filter(Boolean).join(" ");
}
