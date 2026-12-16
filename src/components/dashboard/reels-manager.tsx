"use client";

import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { WorkProject } from "@/lib/api";
import { describeReelUpload, uploadReels } from "@/lib/upload-reels";

type Row = WorkProject & { is_published: boolean };

export function ReelsManager({ projects, onChanged }: { projects: Row[]; onChanged: () => void }) {
  const [projectId, setProjectId] = useState<string>("");
  const [files, setFiles] = useState<File[]>([]);
  const [fileKey, setFileKey] = useState(0);
  const [progress, setProgress] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const busy = progress !== null;
  const allReels = projects.flatMap((p) => p.reels.map((r) => ({ ...r, project: p })));

  async function upload() {
    if (!projectId || files.length === 0) return;
    setMessage(null);
    const result = await uploadReels(projectId, files, (done, total, f) =>
      setProgress(`Uploading ${done + 1} of ${total}: ${f.name}`),
    );
    setProgress(null);
    setMessage({ ok: result.failed.length === 0, text: describeReelUpload(result) });
    setFiles([]);
    setFileKey((k) => k + 1); // clear the file picker so it matches the state
    if (result.uploaded) onChanged();
  }

  async function removeReel(id: number, title: string) {
    if (!confirm(`Remove this reel from “${title}”?`)) return;
    const res = await fetch(`/api/dashboard/reels/${id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) setMessage({ ok: false, text: "Could not remove the reel." });
    onChanged();
  }

  const totalMb = files.reduce((n, f) => n + f.size, 0) / 1048576;

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Upload reels</CardTitle>
          <CardDescription>Pick the client project and one or more videos. mp4, mov or webm, up to 300 MB each.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {message && (
            <Alert variant={message.ok ? "default" : "destructive"}><AlertDescription>{message.text}</AlertDescription></Alert>
          )}
          <div className="space-y-2">
            <Label htmlFor="reel-project">Project</Label>
            <select id="reel-project" value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={busy}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">Choose a project…</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} · {p.client_name}{p.reels.length ? ` (${p.reels.length} reel${p.reels.length === 1 ? "" : "s"})` : ""}
                </option>
              ))}
            </select>
            {projects.length === 0 && <p className="text-xs text-muted-foreground">Upload a project first in “Upload work”.</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="reel-file">Video files</Label>
            <Input key={fileKey} id="reel-file" type="file" multiple disabled={busy} accept="video/mp4,video/quicktime,video/webm"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
            {files.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {files.length} video{files.length === 1 ? "" : "s"} selected · {totalMb.toFixed(1)} MB. Hold ⌘ or Shift to pick several.
              </p>
            )}
          </div>
          <Button className="w-full" onClick={upload} disabled={busy || !projectId || files.length === 0}>
            {busy ? "Uploading… keep this tab open" : files.length > 1 ? `Upload ${files.length} reels` : "Upload reel"}
          </Button>
          {progress && <p className="text-xs text-muted-foreground">{progress}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reels on the site ({allReels.length})</CardTitle>
          <CardDescription>These play in the Reels section of the homepage.</CardDescription>
        </CardHeader>
        <CardContent>
          {allReels.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">No reels yet.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {allReels.map((r) => (
                <div key={r.id} className="space-y-2 rounded-xl border p-3">
                  <video src={r.video} controls playsInline preload="metadata" className="aspect-[9/16] w-full rounded-lg bg-black object-cover" />
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{r.project.title}</p>
                      <p className="text-xs text-muted-foreground">{r.project.client_name}{r.project.is_published ? "" : " · hidden"}</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => removeReel(r.id, r.project.title)}>Remove</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
