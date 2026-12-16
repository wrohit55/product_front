"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export type ReelItem = { id: number; video: string; title: string; client: string; category: string; categoryLabel: string };

/** Scroll speed in pixels per second. */
const SPEED = 35;
/** The row is padded by repeating reels so it always overflows the screen. */
const MIN_ITEMS = 8;
/** Tilt (degrees) and extra size of cards at the edges, for the curved look. */
const EDGE_TILT = 26;
const EDGE_SCALE = 0.12;

function fill<T>(items: T[], min: number): T[] {
  if (items.length === 0) return items;
  const out: T[] = [];
  while (out.length < min) out.push(...items);
  return out;
}

/** Client reels as one curved, slowly scrolling row. Clicking a reel plays it in a popup. */
export function ReelsCarousel({ reels }: { reels: ReelItem[] }) {
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState<ReelItem | null>(null);

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const r of reels) seen.set(r.category, r.categoryLabel);
    return [...seen.entries()];
  }, [reels]);
  const visible = filter === "all" ? reels : reels.filter((r) => r.category === filter);

  return (
    <>
      {categories.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>All reels</Button>
          {categories.map(([value, label]) => (
            <Button key={value} size="sm" variant={filter === value ? "default" : "outline"} onClick={() => setFilter(value)}>{label}</Button>
          ))}
        </div>
      )}

      <CurvedRow key={filter} items={visible} paused={!!active} onOpen={setActive} />

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="sm:max-w-md">
          {active && (
            <>
              <DialogHeader>
                <DialogTitle>{active.title}</DialogTitle>
                <DialogDescription>{active.client} · {active.categoryLabel}</DialogDescription>
              </DialogHeader>
              <video src={active.video} controls autoPlay playsInline className="aspect-[9/16] max-h-[70vh] w-full rounded-lg bg-black object-contain" />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function CurvedRow({ items, paused, onOpen }: { items: ReelItem[]; paused: boolean; onOpen: (r: ReelItem) => void }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const loop = fill(items, MIN_ITEMS);
  const cards = [...loop, ...loop]; // two copies so the loop has no seam

  useEffect(() => {
    const vp = viewport.current;
    const tr = track.current;
    if (!vp || !tr || loop.length === 0) return;
    const els = Array.from(tr.children) as HTMLElement[];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cardW = 0, step = 0, half = 0, vpW = 0;
    const measure = () => {
      cardW = els[0].offsetWidth;
      step = els.length > 1 ? els[1].offsetLeft - els[0].offsetLeft : cardW;
      half = step * loop.length;
      vpW = vp.clientWidth;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(vp);

    let offset = 0;
    let speed = reduceMotion ? 0 : SPEED;
    let last = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Ease to a stop on hover / while a reel plays, and ease back after.
      const target = reduceMotion || hovering.current || pausedRef.current ? 0 : SPEED;
      speed += (target - speed) * Math.min(1, dt * 4);
      offset = (offset + speed * dt) % half;
      tr.style.transform = `translate3d(${-offset}px, 0, 0)`;

      // Tilt each card by its distance from the middle: edges turn in and grow.
      const scroll = vp.scrollLeft; // only non-zero when reduced motion allows manual scrolling
      const mid = vpW / 2;
      for (let i = 0; i < els.length; i++) {
        const center = i * step - offset - scroll + cardW / 2;
        const n = Math.max(-1.3, Math.min(1.3, (center - mid) / mid));
        const inner = els[i].firstElementChild as HTMLElement;
        inner.style.transform = `perspective(1100px) rotateY(${(-n * EDGE_TILT).toFixed(2)}deg) scale(${(1 + Math.abs(n) * EDGE_SCALE).toFixed(3)})`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [loop.length]);

  if (items.length === 0) {
    return <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No reels in this category yet.</p>;
  }

  return (
    <div
      ref={viewport}
      className="-mx-6 overflow-hidden px-6 motion-reduce:overflow-x-auto"
      onMouseEnter={() => (hovering.current = true)}
      onMouseLeave={() => (hovering.current = false)}
      onFocus={() => (hovering.current = true)}
      onBlur={() => (hovering.current = false)}
    >
      <div ref={track} className="flex w-max gap-8 py-12 will-change-transform">
        {cards.map((r, i) => {
          // Only the first appearance of each reel is announced and focusable.
          const hidden = i >= items.length;
          return (
            <div key={i} className="w-56 shrink-0 sm:w-64" aria-hidden={hidden || undefined}>
              <div
                role="button"
                tabIndex={hidden ? -1 : 0}
                aria-label={hidden ? undefined : `Play reel: ${r.title} for ${r.client}`}
                onClick={() => onOpen(r)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(r))}
                className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl bg-neutral-900 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.35)] outline-none focus-visible:ring-4 focus-visible:ring-primary/50"
              >
                <video
                  src={`${r.video}#t=0.1`}
                  muted
                  playsInline
                  preload="metadata"
                  tabIndex={-1}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  {r.categoryLabel}
                </span>
                <span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-neutral-900 opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Play className="ml-0.5 size-5 fill-current" />
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 pt-16">
                  <p className="truncate text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-400">{r.client}</p>
                  <p className="mt-1 line-clamp-2 text-lg font-semibold leading-snug text-white">{r.title}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
