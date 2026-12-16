"use client";

import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { describeReelUpload, uploadReels } from "@/lib/upload-reels";

const CATEGORIES = [
  { value: "seo", label: "SEO / AEO / GEO" },
  { value: "social", label: "Social Media" },
  { value: "ads", label: "Paid Ads" },
  { value: "web", label: "Web & Software" },
  { value: "brand", label: "Branding & Design" },
];

export function UploadForm({ onCreated }: { onCreated: () => void }) {
  const [formKey, setFormKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [published, setPublished] = useState(true);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set("is_published", published ? "true" : "false");
    // Reels go up one at a time after the project exists, not in this request.
    const reels = data.getAll("reel_video").filter((f): f is File => f instanceof File && f.size > 0);
    data.delete("reel_video");
    setBusy(true);
    setMessage(null);
    let res: Response;
    try {
      setProgress("Saving project…");
      res = await fetch("/api/dashboard/projects", { method: "POST", body: data });
    } catch {
      setBusy(false);
      setProgress(null);
      setMessage({ ok: false, text: "Upload failed: the connection to the server dropped. Check the server is running and try again." });
      return;
    }
    const body = await res.json().catch(() => ({}));
    if (res.ok) {
      let text = "Project saved.";
      let ok = true;
      if (reels.length) {
        const result = await uploadReels(body.id, reels, (done, total, f) =>
          setProgress(`Uploading reel ${done + 1} of ${total}: ${f.name}`),
        );
        text += ` ${describeReelUpload(result)}`;
        ok = result.failed.length === 0;
      }
      setBusy(false);
      setProgress(null);
      setMessage({ ok, text });
      setFormKey((k) => k + 1);
      setPublished(true);
      onCreated();
    } else {
      setBusy(false);
      setProgress(null);
      const text = body.detail ?? Object.entries(body).map(([k, v]) => `${k}: ${v}`).join(" · ");
      setMessage({ ok: false, text: text || "Could not save the project." });
    }
  }

  return (
    <form key={formKey} onSubmit={submit} className="grid gap-6 md:grid-cols-2">
      {message && (
        <div className="md:col-span-2">
          <Alert variant={message.ok ? "default" : "destructive"}><AlertDescription>{message.text}</AlertDescription></Alert>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="client_name">Client name</Label>
        <Input id="client_name" name="client_name" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="client_industry">Industry</Label>
        <Input id="client_industry" name="client_industry" placeholder="e.g. Hotel, Restaurant" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="title">Project title</Label>
        <Input id="title" name="title" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="category">Service category</Label>
        <select id="category" name="category" defaultValue="seo"
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="summary">What you did</Label>
        <Textarea id="summary" name="summary" rows={4} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="result">Result</Label>
        <Input id="result" name="result" placeholder="e.g. +240% organic traffic in 6 months" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input id="tags" name="tags" placeholder="Local SEO, Google Ads" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="project_url">Live project URL</Label>
        <Input id="project_url" name="project_url" type="url" placeholder="https://" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="year">Year</Label>
        <Input id="year" name="year" type="number" defaultValue={2026} min={2000} max={2100} />
      </div>

      <div className="space-y-2 rounded-lg border p-4">
        <Label htmlFor="cover_image">Cover image</Label>
        <Input id="cover_image" name="cover_image" type="file" accept="image/*" />
      </div>
      <div className="space-y-2 rounded-lg border p-4">
        <Label htmlFor="reel_video">Client reels (videos)</Label>
        <Input id="reel_video" name="reel_video" type="file" multiple accept="video/mp4,video/quicktime,video/webm" />
        <p className="text-xs text-muted-foreground">You can pick several videos at once.</p>
      </div>
      <div className="space-y-2 rounded-lg border p-4 md:col-span-2">
        <Label htmlFor="portfolio_file">Portfolio file (PDF or image)</Label>
        <Input id="portfolio_file" name="portfolio_file" type="file" accept="application/pdf,image/*" />
      </div>

      <div className="flex items-center justify-between md:col-span-2">
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="size-4" />
          Publish on the website
        </label>
        <div className="flex items-center gap-3">
          {progress && <span className="text-xs text-muted-foreground">{progress}</span>}
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save project"}</Button>
        </div>
      </div>
    </form>
  );
}
