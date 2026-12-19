"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Film, FolderKanban, Globe, KeyRound, LayoutDashboard, LogOut, Newspaper, Search, Trash2, Upload } from "lucide-react";
import { UploadForm } from "./upload-form";
import { ReelsManager } from "./reels-manager";
import { PostsManager } from "./posts-manager";
import type { WorkProject } from "@/lib/api";
import { describeReelUpload, uploadReels } from "@/lib/upload-reels";

type Row = WorkProject & { is_published: boolean };
type Section = "overview" | "work" | "upload" | "reels" | "blog";

const NAV: { key: Section; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "overview", label: "Dashboard", icon: LayoutDashboard },
  { key: "work", label: "Client work", icon: FolderKanban },
  { key: "upload", label: "Upload work", icon: Upload },
  { key: "reels", label: "Reels", icon: Film },
  { key: "blog", label: "Blog", icon: Newspaper },
];

const TITLES: Record<Section, { title: string; sub: string }> = {
  overview: { title: "Dashboard", sub: "An overview of your portfolio, reels and blog." },
  work: { title: "Client work", sub: "Publish, add files, or remove projects." },
  upload: { title: "Upload work", sub: "Add a new client project to the site." },
  reels: { title: "Reels", sub: "Upload and manage short-form videos." },
  blog: { title: "Blog", sub: "Write and publish articles." },
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function DashboardClient({ username }: { username: string }) {
  const router = useRouter();
  const [section, setSection] = useState<Section>("overview");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [managing, setManaging] = useState<Row | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/dashboard/projects", { cache: "no-store" });
    if (res.ok) setRows(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => `${r.title} ${r.client_name} ${r.category_label}`.toLowerCase().includes(q));
  }, [rows, query]);

  const stats = [
    { label: "Projects", value: rows.length, icon: FolderKanban, tone: "bg-orange-100 text-orange-600" },
    { label: "Published", value: rows.filter((r) => r.is_published).length, icon: Globe, tone: "bg-emerald-100 text-emerald-600" },
    { label: "Reels", value: rows.reduce((n, r) => n + r.reels.length, 0), icon: Film, tone: "bg-violet-100 text-violet-600" },
    { label: "Portfolio files", value: rows.filter((r) => r.portfolio_file).length, icon: FileText, tone: "bg-sky-100 text-sky-600" },
  ];

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  async function togglePublished(row: Row, value: boolean) {
    await fetch(`/api/dashboard/projects/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: value }),
    });
    load();
  }

  async function remove(row: Row) {
    if (!confirm(`Delete “${row.title}” and its files?`)) return;
    await fetch(`/api/dashboard/projects/${row.id}`, { method: "DELETE" });
    load();
  }

  const header = TITLES[section];

  return (
    <div className="flex min-h-screen bg-muted/40">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-background md:flex">
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">R</span>
          <div>
            <p className="font-bold leading-none">Rohit Dahal</p>
            <p className="mt-1 text-[11px] uppercase tracking-widest text-muted-foreground">Admin</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map((n) => (
            <button key={n.key} onClick={() => setSection(n.key)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                section === n.key ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}>
              <n.icon className="size-4" />
              {n.label}
            </button>
          ))}
        </nav>
        <div className="space-y-2 border-t p-4">
          <Link href="/" className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted">View website →</Link>
          <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{username}</p>
              <p className="text-xs text-muted-foreground">Owner</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <button onClick={() => setChangingPassword(true)} aria-label="Change password" title="Change password" className="rounded-md p-1.5 text-muted-foreground hover:bg-background hover:text-foreground">
                <KeyRound className="size-4" />
              </button>
              <button onClick={logout} aria-label="Log out" title="Log out" className="rounded-md p-1.5 text-muted-foreground hover:bg-background hover:text-foreground">
                <LogOut className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b bg-background px-6 py-4">
          <div>
            <h1 className="text-xl font-bold">{header.title}</h1>
            <p className="text-sm text-muted-foreground">{header.sub}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-2 md:hidden">
              <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>View site</Link>
              <button onClick={() => setChangingPassword(true)} className={buttonVariants({ variant: "outline", size: "sm" })}>Password</button>
              <button onClick={logout} className={buttonVariants({ variant: "outline", size: "sm" })}>Log out</button>
            </div>
          </div>
        </header>

        {/* Mobile section switcher */}
        <div className="flex gap-2 overflow-x-auto border-b bg-background px-4 py-2 md:hidden">
          {NAV.map((n) => (
            <Button key={n.key} size="sm" variant={section === n.key ? "default" : "outline"} onClick={() => setSection(n.key)}>{n.label}</Button>
          ))}
        </div>

        <main className="flex-1 space-y-8 p-6">
          {section === "overview" && (
            <>
              <div>
                <p className="text-sm text-muted-foreground">{greeting()}, {username}</p>
                <h2 className="text-2xl font-bold">Here is your portfolio at a glance</h2>
              </div>

              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {stats.map((s) => (
                  <Card key={s.label} className="shadow-none">
                    <CardContent className="flex items-center gap-4 p-5">
                      <span className={`flex size-11 items-center justify-center rounded-xl ${s.tone}`}>
                        <s.icon className="size-5" />
                      </span>
                      <div>
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                        <p className="text-3xl font-bold">{s.value}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="shadow-none">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
                  <div>
                    <CardTitle>Recent work</CardTitle>
                    <CardDescription>Your latest client projects.</CardDescription>
                  </div>
                  <SearchBox value={query} onChange={setQuery} />
                </CardHeader>
                <CardContent>
                  <WorkTable rows={filtered.slice(0, 8)} loading={loading} onPublish={togglePublished} onManage={setManaging} onDelete={remove} />
                </CardContent>
              </Card>
            </>
          )}

          {section === "work" && (
            <Card className="shadow-none">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle>All client work</CardTitle>
                  <CardDescription>{rows.length} projects</CardDescription>
                </div>
                <SearchBox value={query} onChange={setQuery} />
              </CardHeader>
              <CardContent>
                <WorkTable rows={filtered} loading={loading} onPublish={togglePublished} onManage={setManaging} onDelete={remove} />
              </CardContent>
            </Card>
          )}

          {section === "upload" && (
            <Card className="shadow-none">
              <CardHeader>
                <CardTitle>Upload recent work</CardTitle>
                <CardDescription>Add a client project with its cover image, optional reel and portfolio file.</CardDescription>
              </CardHeader>
              <CardContent>
                <UploadForm onCreated={load} />
              </CardContent>
            </Card>
          )}

          {section === "reels" && <ReelsManager projects={rows} onChanged={load} />}

          {section === "blog" && <PostsManager />}
        </main>
      </div>

      {/* Look the project up in the latest rows so counts refresh after an upload. */}
      <ManageFilesDialog project={managing ? rows.find((r) => r.id === managing.id) ?? managing : null} onClose={() => setManaging(null)} onSaved={load} />
      <ChangePasswordDialog open={changingPassword} onClose={() => setChangingPassword(false)} />
    </div>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative w-full max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search by client or project" className="pl-9" />
    </div>
  );
}

function WorkTable({
  rows,
  loading,
  onPublish,
  onManage,
  onDelete,
}: {
  rows: Row[];
  loading: boolean;
  onPublish: (r: Row, v: boolean) => void;
  onManage: (r: Row) => void;
  onDelete: (r: Row) => void;
}) {
  if (loading) return <p className="py-12 text-center text-muted-foreground">Loading…</p>;
  if (rows.length === 0) return <p className="py-12 text-center text-muted-foreground">No projects match. Add one in “Upload work”.</p>;
  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted/50">
          <TableHead>Project</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Year</TableHead>
          <TableHead>Files</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.id}>
            <TableCell>
              <p className="font-medium">{r.title}</p>
              <p className="text-xs text-muted-foreground">{r.client_name}{r.client_industry ? ` · ${r.client_industry}` : ""}</p>
            </TableCell>
            <TableCell><Badge variant="secondary">{r.category_label}</Badge></TableCell>
            <TableCell>{r.year}</TableCell>
            <TableCell className="space-x-1">
              {r.reels.length > 0 && (
                <Badge variant="outline"><Film className="mr-1 size-3" />{r.reels.length} reel{r.reels.length === 1 ? "" : "s"}</Badge>
              )}
              {r.portfolio_file && <Badge variant="outline"><FileText className="mr-1 size-3" />Portfolio</Badge>}
              {r.reels.length === 0 && !r.portfolio_file && <span className="text-xs text-muted-foreground">None</span>}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Switch checked={r.is_published} onCheckedChange={(v) => onPublish(r, v)} />
                <span className="text-xs text-muted-foreground">{r.is_published ? "Live" : "Hidden"}</span>
              </div>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => onManage(r)}>Files</Button>
                <Button size="sm" variant="ghost" onClick={() => onDelete(r)} aria-label="Delete">
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ManageFilesDialog({
  project,
  onClose,
  onSaved,
}: {
  project: Row | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function attach(field: "cover_image" | "portfolio_file", files: File[]) {
    if (!project || !files[0]) return;
    setBusy(field);
    setError(null);
    const data = new FormData();
    data.set(field, files[0]);
    try {
      const res = await fetch(`/api/dashboard/projects/${project.id}`, { method: "PATCH", body: data });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) setError(body.detail ?? "Upload failed.");
      else onSaved();
    } catch {
      setError("Upload failed: the connection to the server dropped.");
    } finally {
      setBusy(null);
    }
  }

  async function addReels(files: File[]) {
    if (!project || files.length === 0) return;
    setBusy("reels");
    setError(null);
    const result = await uploadReels(project.id, files);
    setBusy(null);
    if (result.failed.length) setError(describeReelUpload(result));
    if (result.uploaded) onSaved();
  }

  return (
    <Dialog open={!!project} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{project?.title}</DialogTitle>
          <DialogDescription>{project?.client_name} · add or replace files</DialogDescription>
        </DialogHeader>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <FileField label="Cover image" status={project?.cover_image ? "Attached" : "Not added"} accept="image/*" busy={busy === "cover_image"} onPick={(f) => attach("cover_image", f)} />
        <FileField
          label="Add client reels (videos)"
          status={project?.reels.length ? `${project.reels.length} attached` : "Not added"}
          accept="video/mp4,video/quicktime,video/webm"
          multiple
          busy={busy === "reels"}
          onPick={addReels}
        />
        <FileField label="Portfolio file (PDF or image)" status={project?.portfolio_file ? "Attached" : "Not added"} accept="application/pdf,image/*" busy={busy === "portfolio_file"} onPick={(f) => attach("portfolio_file", f)} />
      </DialogContent>
    </Dialog>
  );
}

function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmNext, setConfirmNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function close() {
    setCurrent("");
    setNext("");
    setConfirmNext("");
    setError(null);
    setDone(false);
    onClose();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next.length < 8) return setError("New password must be at least 8 characters.");
    if (next !== confirmNext) return setError("The new passwords don’t match.");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current_password: current, new_password: next }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) setError(body.detail ?? "Could not change the password.");
      else setDone(true);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Change password</DialogTitle>
          <DialogDescription>Use at least 8 characters.</DialogDescription>
        </DialogHeader>
        {done ? (
          <div className="space-y-4">
            <p className="text-sm text-emerald-600">Password changed. Use the new one next time you log in.</p>
            <Button className="w-full" onClick={close}>Done</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current password</Label>
              <PasswordInput id="current-password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <PasswordInput id="new-password" autoComplete="new-password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <PasswordInput id="confirm-password" autoComplete="new-password" required minLength={8} value={confirmNext} onChange={(e) => setConfirmNext(e.target.value)} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>{busy ? "Saving…" : "Change password"}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function FileField({ label, status, accept, multiple, busy, onPick }: { label: string; status: string; accept: string; multiple?: boolean; busy: boolean; onPick: (files: File[]) => void }) {
  const [key, setKey] = useState(0);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-xs text-muted-foreground">{status}</span>
      </div>
      <Input key={key} type="file" accept={accept} multiple={multiple} disabled={busy}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          setKey((k) => k + 1); // reset so the same file can be picked again
          if (files.length) onPick(files);
        }} />
      {busy && <p className="text-xs text-muted-foreground">Uploading…</p>}
    </div>
  );
}
