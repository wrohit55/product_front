"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { WorkProject } from "@/lib/api";

const FILTERS = [
  { value: "all", label: "All work" },
  { value: "seo", label: "SEO / AEO / GEO" },
  { value: "social", label: "Social Media" },
  { value: "ads", label: "Paid Ads" },
  { value: "web", label: "Web & Software" },
  { value: "brand", label: "Branding" },
];

/** How far apart neighbouring cards sit, as a share of one card's width. */
const SPACING = 0.68;
/** Each step away from the centre shrinks the card by this much. */
const STEP_SCALE = 0.13;
/** Each step away from the centre tilts the card by this many degrees. */
const STEP_TILT = 14;
/** Cards shown on each side of the centre card. */
const SIDE = 2;
/** Auto-advance interval in ms; 0 turns auto-advance off. */
const AUTOPLAY = 4500;

/** Signed distance from the active card, wrapped so the row loops both ways. */
function offsetOf(i: number, active: number, n: number) {
  let d = i - active;
  if (d > n / 2) d -= n;
  if (d < -n / 2) d += n;
  return d;
}

function CardFace({ project: p }: { project: WorkProject }) {
  const reel = p.reels[0]?.video;
  return (
    <>
      {p.cover_image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.cover_image} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      ) : reel ? (
        <video src={`${reel}#t=0.1`} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-orange-400 via-orange-600 to-zinc-900" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />
      <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-zinc-900">{p.year}</span>
        <span className="rounded-full bg-zinc-900/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{p.category_label}</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5 text-left">
        <p className="text-lg font-bold leading-snug text-white sm:text-xl">{p.title}</p>
        <p className="mt-1 text-sm text-white/75">
          {p.client_name}
          {p.reels.length > 0 && ` · ▶ ${p.reels.length === 1 ? "Reel" : `${p.reels.length} reels`}`}
        </p>
      </div>
    </>
  );
}

function Coverflow({ items: real, paused, onOpen }: { items: WorkProject[]; paused: boolean; onOpen: (p: WorkProject) => void }) {
  // With only a few projects, repeat them so both sides of the centre card are filled.
  const copies = real.length > 1 ? Math.ceil((SIDE * 2 + 2) / real.length) : 1;
  const items = useMemo(() => Array.from({ length: copies }, () => real).flat(), [real, copies]);
  const n = items.length;
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);

  const go = useCallback((step: number) => setActive((a) => (a + step + n) % n), [n]);

  useEffect(() => {
    if (!AUTOPLAY || paused || hover || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => go(1), AUTOPLAY);
    return () => window.clearInterval(t);
  }, [go, paused, hover, n]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
    >
      <div
        className="relative -mx-6 h-[24rem] touch-pan-y select-none overflow-x-clip [perspective:1400px] sm:h-[28rem]"
        onPointerDown={(e) => (drag.current = { x: e.clientX, moved: false })}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.moved || Math.abs(e.clientX - d.x) < 40) return;
          d.moved = true;
          go(e.clientX < d.x ? 1 : -1);
        }}
        onPointerUp={() => setTimeout(() => (drag.current = null))}
        onPointerCancel={() => (drag.current = null)}
      >
        {items.map((p, i) => {
          const o = n === 1 ? 0 : offsetOf(i, active, n);
          const abs = Math.abs(o);
          const shown = abs <= SIDE;
          return (
            <div
              key={`${p.id}-${i}`}
              role="button"
              tabIndex={o === 0 ? 0 : -1}
              aria-hidden={!shown}
              aria-label={o === 0 ? `Open ${p.title}` : `Show ${p.title}`}
              onClick={() => {
                if (drag.current?.moved) return;
                if (o === 0) onOpen(p);
                else go(o);
              }}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), o === 0 ? onOpen(p) : go(o))}
              className="absolute left-1/2 top-1/2 aspect-[3/4] w-56 cursor-pointer overflow-hidden rounded-3xl bg-zinc-800 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.45)] outline-none transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(.22,.8,.3,1)] focus-visible:ring-4 focus-visible:ring-orange-400 sm:w-72"
              style={{
                transform: `translate(-50%, -50%) translateX(${o * SPACING * 100}%) rotateY(${-o * STEP_TILT}deg) scale(${1 - abs * STEP_SCALE})`,
                zIndex: 10 - abs,
                opacity: shown ? 1 : 0,
                filter: o === 0 ? "none" : `brightness(${1 - abs * 0.18})`,
                pointerEvents: shown ? "auto" : "none",
              }}
            >
              <CardFace project={p} />
            </div>
          );
        })}
      </div>

      {real.length > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <Button variant="outline" size="icon" className="size-11 rounded-full bg-background shadow-sm" onClick={() => go(-1)} aria-label="Previous project">
            <ChevronLeft />
          </Button>
          <span className="min-w-14 text-center text-sm tabular-nums text-muted-foreground" aria-live="polite">
            {(active % real.length) + 1} / {real.length}
          </span>
          <Button variant="outline" size="icon" className="size-11 rounded-full bg-background shadow-sm" onClick={() => go(1)} aria-label="Next project">
            <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  );
}

export function WorkGrid({ projects }: { projects: WorkProject[] }) {
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState<WorkProject | null>(null);

  const visible = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.category === filter)),
    [filter, projects],
  );
  const filters = useMemo(
    () => FILTERS.filter((f) => f.value === "all" || projects.some((p) => p.category === f.value)),
    [projects],
  );

  if (projects.length === 0) {
    return (
      <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
        Client work will appear here once it is added in the dashboard.
      </p>
    );
  }

  return (
    <>
      {filters.length > 2 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {filters.map((f) => (
            <Button key={f.value} size="sm" variant={filter === f.value ? "default" : "outline"} onClick={() => setFilter(f.value)}>
              {f.label}
            </Button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No work in this category yet.</p>
      ) : (
        <Coverflow key={filter} items={visible} paused={!!active} onOpen={setActive} />
      )}

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="sm:max-w-2xl">
          {active && (
            <>
              <DialogHeader>
                <DialogTitle>{active.title}</DialogTitle>
                <DialogDescription>
                  {active.client_name}
                  {active.client_industry ? ` · ${active.client_industry}` : ""} · {active.year}
                </DialogDescription>
              </DialogHeader>
              {active.reels.length === 1 ? (
                <video src={active.reels[0].video} controls playsInline className="max-h-96 w-full rounded-lg bg-black" />
              ) : active.reels.length > 1 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {active.reels.map((r) => (
                    <video key={r.id} src={r.video} controls playsInline preload="metadata" className="aspect-[9/16] w-full rounded-lg bg-black object-cover" />
                  ))}
                </div>
              ) : (
                active.cover_image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={active.cover_image} alt={active.title} className="max-h-96 w-full rounded-lg object-cover" />
                )
              )}
              <p className="whitespace-pre-line text-sm leading-relaxed">{active.summary}</p>
              {active.result && <p className="font-semibold text-primary">Result: {active.result}</p>}
              <div className="flex flex-wrap gap-2">
                {active.tags.map((t) => (
                  <Badge key={t} variant="secondary">{t}</Badge>
                ))}
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                {active.project_url && (
                  <a href={active.project_url} target="_blank" rel="noreferrer" className="underline">View live project →</a>
                )}
                {active.portfolio_file && (
                  <a href={active.portfolio_file} target="_blank" rel="noreferrer" className="underline">Download portfolio file →</a>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
