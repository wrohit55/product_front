"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ArticleBody } from "@/components/blog/article-body";
import { parseBody, readingMinutes, slugify } from "@/lib/blog-format";
import { Bold, Heading2, Heading3, Italic, Link2, Image as ImageIcon, List, ListOrdered, Minus, Pencil, Plus, Quote, Trash2 } from "lucide-react";

type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_image: string | null;
  is_published: boolean;
  published_at: string;
  updated_at: string;
  author: string;
  meta_description: string;
};

export function PostsManager() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Post | "new" | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/dashboard/posts", { cache: "no-store" });
    if (res.ok) setPosts(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function togglePublished(post: Post, value: boolean) {
    const data = new FormData();
    data.set("is_published", value ? "true" : "false");
    await fetch(`/api/dashboard/posts/${post.id}`, { method: "PATCH", body: data });
    load();
  }

  async function remove(post: Post) {
    if (!confirm(`Delete “${post.title}”?`)) return;
    await fetch(`/api/dashboard/posts/${post.id}`, { method: "DELETE" });
    load();
  }

  return (
    <Card className="shadow-none">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
        <div>
          <CardTitle>Blog posts</CardTitle>
          <CardDescription>{posts.length} posts · drafts stay hidden until published</CardDescription>
        </div>
        <Button onClick={() => setEditing("new")}><Plus className="mr-2 size-4" />Write new post</Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="py-10 text-center text-muted-foreground">Loading…</p>
        ) : posts.length === 0 ? (
          <p className="py-10 text-center text-muted-foreground">No posts yet. Write your first article.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <p className="font-medium">{p.title}</p>
                    <p className="text-xs text-muted-foreground">/blog/{p.slug}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge variant={p.is_published ? "default" : "secondary"}>{p.is_published ? "Published" : "Draft"}</Badge>
                      <button onClick={() => togglePublished(p, !p.is_published)} className="text-xs text-primary underline underline-offset-4">
                        {p.is_published ? "Unpublish" : "Publish"}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{(p.updated_at || p.published_at).slice(0, 10)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {p.is_published && (
                        <Link href={`/blog/${p.slug}`} target="_blank" className={buttonVariants({ variant: "outline", size: "sm" })}>View</Link>
                      )}
                      <Button size="sm" variant="outline" onClick={() => setEditing(p)}><Pencil className="mr-1 size-3" />Edit</Button>
                      <Button size="sm" variant="ghost" onClick={() => remove(p)} aria-label="Delete">
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      <PostEditor
        post={editing === "new" ? null : editing}
        open={editing !== null}
        onClose={() => setEditing(null)}
        onSaved={() => { setEditing(null); load(); }}
      />
    </Card>
  );
}

/* ---------- Editor ---------- */

function PostEditor({ post, open, onClose, onSaved }: { post: Post | null; open: boolean; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [meta, setMeta] = useState("");
  const [body, setBody] = useState("");
  const [cover, setCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(post?.title ?? "");
    setSlug(post?.slug ?? "");
    setSlugTouched(!!post);
    setAuthor(post?.author ?? "Rohit Dahal");
    setStatus(post?.is_published ? "published" : "draft");
    setMeta(post?.meta_description ?? post?.excerpt ?? "");
    setBody(post?.body ?? "");
    setCover(null);
    setCoverPreview(null);
    setRemoveCover(false);
    setPreview(false);
    setError(null);
  }, [open, post]);

  useEffect(() => {
    if (!cover) return setCoverPreview(null);
    const url = URL.createObjectURL(cover);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [cover]);

  // Auto-fill the slug from the title until the author edits it.
  useEffect(() => {
    if (!slugTouched) setSlug(slugify(title));
  }, [title, slugTouched]);

  /** Insert markdown around the selection (or at the cursor). */
  function insert(before: string, after = "", placeholder = "text") {
    const el = bodyRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = body.slice(start, end) || placeholder;
    const next = body.slice(0, start) + before + selected + after + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  /** Prefix the current line(s) with a block marker, like "## " or "- ". */
  function linePrefix(prefix: string) {
    const el = bodyRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const lineStart = body.lastIndexOf("\n", start - 1) + 1;
    setBody(body.slice(0, lineStart) + prefix + body.slice(lineStart));
    requestAnimationFrame(() => el.focus());
  }

  const seo = useMemo(() => {
    const words = body.trim().split(/\s+/).filter(Boolean).length;
    const hasH2 = /(^|\n)## /.test(body);
    return [
      { ok: title.length >= 30 && title.length <= 60, text: `Title length ${title.length}/60 characters (aim 30–60)` },
      { ok: meta.length >= 120 && meta.length <= 160, text: `Meta description ${meta.length}/160 characters (aim 120–160)` },
      { ok: slug.length > 0 && slug.length <= 60, text: "Clean, short URL slug" },
      { ok: words >= 300, text: `Article length ${words} words (aim 300+)` },
      { ok: hasH2, text: "Uses at least one ## subheading" },
      { ok: !!cover || !!post?.cover_image && !removeCover, text: "Cover image added (also used for social sharing)" },
    ];
  }, [title, meta, slug, body, cover, post, removeCover]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData();
    data.set("title", title);
    data.set("slug", slug);
    data.set("author", author);
    data.set("meta_description", meta);
    data.set("body", body);
    data.set("is_published", status === "published" ? "true" : "false");
    if (cover) data.set("cover_image", cover);
    if (removeCover) data.set("remove_cover_image", "true");
    setBusy(true);
    setError(null);
    const res = await fetch(post ? `/api/dashboard/posts/${post.id}` : "/api/dashboard/posts", {
      method: post ? "PATCH" : "POST",
      body: data,
    });
    setBusy(false);
    const out = await res.json().catch(() => ({}));
    if (res.ok) onSaved();
    else setError(out.detail ?? "Could not save the post.");
  }

  const previewBlocks = useMemo(() => parseBody(body), [body]);
  const existingCover = !removeCover && post?.cover_image ? post.cover_image : null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-6 sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>{post ? "Edit blog post" : "Write new blog post"}</DialogTitle>
          <DialogDescription>Write in the editor, then check the SEO checklist before publishing.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="min-w-0 space-y-5">
            {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Why AEO matters for Nepali businesses" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug (URL)</Label>
                <Input id="slug" value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} placeholder="auto-generated-slug" />
                <p className="text-xs text-muted-foreground">Site address: /blog/{slug || "your-slug"}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="author">Author name</Label>
                <Input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Rohit Dahal" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="meta">Meta description (SEO)</Label>
                <span className="text-xs text-muted-foreground">{meta.length}/160</span>
              </div>
              <Textarea id="meta" rows={2} value={meta} onChange={(e) => setMeta(e.target.value)} placeholder="Short summary shown in Google results and when shared on social media." />
              <p className="text-xs text-muted-foreground">Aim for 120–160 characters. Leave empty to use the start of the article.</p>
            </div>

            <div className="space-y-2">
              <Label>Cover image</Label>
              {(coverPreview || existingCover) ? (
                <div className="relative overflow-hidden rounded-xl border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverPreview ?? existingCover!} alt="" className="aspect-[16/9] w-full object-cover" />
                  <div className="absolute right-3 top-3 flex gap-2">
                    <label className="cursor-pointer rounded-md bg-background/90 px-3 py-1.5 text-xs font-medium shadow">
                      Replace<input type="file" accept="image/*" className="sr-only" onChange={(e) => { setCover(e.target.files?.[0] ?? null); setRemoveCover(false); }} />
                    </label>
                    <button type="button" className="rounded-md bg-background/90 px-3 py-1.5 text-xs font-medium shadow"
                      onClick={() => { setCover(null); setRemoveCover(true); }}>Remove</button>
                  </div>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-10 text-center text-sm text-muted-foreground hover:bg-muted/50">
                  <ImageIcon className="size-6 text-primary" />
                  Click to upload a cover image (16:9 works best)
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => setCover(e.target.files?.[0] ?? null)} />
                </label>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>Content editor</Label>
                <div className="flex gap-1 rounded-lg border p-1">
                  <Button type="button" size="sm" variant={preview ? "ghost" : "secondary"} onClick={() => setPreview(false)}>Write</Button>
                  <Button type="button" size="sm" variant={preview ? "secondary" : "ghost"} onClick={() => setPreview(true)}>Preview</Button>
                </div>
              </div>
              {!preview && (
                <div className="flex flex-wrap gap-1 rounded-lg border bg-muted/40 p-1">
                  <ToolBtn label="Heading 2" onClick={() => linePrefix("## ")}><Heading2 className="size-4" /></ToolBtn>
                  <ToolBtn label="Heading 3" onClick={() => linePrefix("### ")}><Heading3 className="size-4" /></ToolBtn>
                  <ToolBtn label="Bold" onClick={() => insert("**", "**")}><Bold className="size-4" /></ToolBtn>
                  <ToolBtn label="Italic" onClick={() => insert("*", "*")}><Italic className="size-4" /></ToolBtn>
                  <ToolBtn label="Quote" onClick={() => linePrefix("> ")}><Quote className="size-4" /></ToolBtn>
                  <ToolBtn label="Bullet list" onClick={() => linePrefix("- ")}><List className="size-4" /></ToolBtn>
                  <ToolBtn label="Numbered list" onClick={() => linePrefix("1. ")}><ListOrdered className="size-4" /></ToolBtn>
                  <ToolBtn label="Link" onClick={() => insert("[", "](https://)", "link text")}><Link2 className="size-4" /></ToolBtn>
                  <ToolBtn label="Image (paste URL)" onClick={() => insert("\n![", "](https://)\n", "describe the image")}><ImageIcon className="size-4" /></ToolBtn>
                  <ToolBtn label="Divider" onClick={() => insert("\n\n", "\n\n", "")}><Minus className="size-4" /></ToolBtn>
                </div>
              )}
              {preview ? (
                <div className="min-h-[360px] rounded-xl border bg-background p-6">
                  {body.trim() ? <ArticleBody blocks={previewBlocks} title={title || "Preview"} /> : <p className="text-muted-foreground">Nothing to preview yet.</p>}
                </div>
              ) : (
                <Textarea ref={bodyRef} id="body" rows={18} value={body} onChange={(e) => setBody(e.target.value)}
                  placeholder={"Start with an introduction.\n\n## A subheading\n\nParagraph text. Use **bold**, *italic* and [links](https://example.com).\n\n- Bullet point\n- Another point"}
                  className="font-mono text-sm leading-relaxed" required />
              )}
              <p className="text-xs text-muted-foreground">Blank lines separate paragraphs. Images: put <code>![description](https://…)</code> on its own line.</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-5">
              <div className="flex items-center gap-3">
                <Label htmlFor="status">Publish status</Label>
                <select id="status" value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                  className="h-9 rounded-md border border-input bg-transparent px-3 text-sm">
                  <option value="draft">Unpublished (draft)</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                <Button type="submit" disabled={busy}>{busy ? "Saving…" : post ? "Save changes" : "Save post"}</Button>
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-4 lg:h-fit">
            <Card className="shadow-none">
              <CardHeader><CardTitle className="text-base">SEO checklist</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                {seo.map((c) => (
                  <div key={c.text} className="flex gap-2">
                    <span className={c.ok ? "text-emerald-600" : "text-amber-600"}>{c.ok ? "✓" : "•"}</span>
                    <span className={c.ok ? "" : "text-muted-foreground"}>{c.text}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="shadow-none">
              <CardContent className="space-y-1 p-4 text-sm text-muted-foreground">
                <p>Reading time: <span className="font-medium text-foreground">{readingMinutes(body)} min</span></p>
                <p>Google preview title: <span className="text-foreground">{title || "Post title"}</span></p>
                <p className="line-clamp-2">{meta || "Your meta description appears here."}</p>
              </CardContent>
            </Card>
          </aside>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ToolBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}
      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground">
      {children}
    </button>
  );
}
