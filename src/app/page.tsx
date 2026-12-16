import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { WorkGrid } from "@/components/work-grid";
import { ReelsCarousel } from "@/components/reels-carousel";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { getProjects } from "@/lib/api";
import { profile } from "@/lib/site";

function Section({ id, eyebrow, title, className = "", children }: { id: string; eyebrow: string; title: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-20 py-20 ${className}`}>
      <div className="mx-auto max-w-6xl px-6">
        <p className="text-sm font-medium uppercase tracking-widest text-primary">{eyebrow}</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function WorkList() {
  const projects = getProjects();
  return <WorkGrid projects={projects} />;
}

function ReelsList() {
  const reels = getProjects().flatMap((p) =>
    p.reels.map((r) => ({
      id: r.id,
      video: r.video,
      title: p.title,
      client: p.client_name,
      category: p.category,
      categoryLabel: p.category_label,
    })),
  );
  if (reels.length === 0) {
    return <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">Client reels will appear here once uploaded.</p>;
  }
  return <ReelsCarousel reels={reels} />;
}

export default function Home() {

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main id="top">
        {/* Hero */}
        <section className="relative">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-16 md:grid-cols-2 md:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-accent px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent-foreground">
                ★ {profile.titles[0]} · {profile.titles[1]}
              </span>
              <h1 className="mt-6 text-6xl font-bold leading-[0.95] tracking-tight md:text-7xl">
                {profile.name.split(" ").slice(0, 2).join(" ")}
                <span className="block text-primary">{profile.name.split(" ").slice(2).join(" ")}</span>
              </h1>
              <p className="mt-8 text-2xl font-semibold tracking-tight">{profile.headline}</p>
              <p className="mt-4 max-w-lg text-lg text-muted-foreground">
                Building brands, scaling digital presence, and engineering growth through data-driven marketing, SEO/GEO optimization, and practical technology.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a href="#work" className={buttonVariants({ size: "lg" })}>View My Work →</a>
                <a href="#reels" className={buttonVariants({ size: "lg", variant: "outline" })}>Watch Reels ▷</a>
                <a href="#contact" className="px-3 text-sm font-medium underline-offset-4 hover:underline">Contact Me</a>
              </div>
              <p className="mt-10 border-t pt-6 text-sm text-muted-foreground">📍 {profile.titles[4]} · {profile.location}</p>
            </div>

            <div className="relative">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[oklch(0.5_0.19_30)] p-8 text-primary-foreground shadow-2xl shadow-primary/30">
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <p className="text-6xl font-bold">100+</p>
                    <p className="mt-1 text-sm opacity-90">Projects completed</p>
                  </div>
                  <div className="flex size-44 items-center justify-center rounded-2xl bg-white/15 text-6xl font-bold ring-1 ring-white/30">RD</div>
                </div>
                <div className="mt-6 flex items-end justify-between">
                  <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur">
                    <p className="text-xl font-bold">+320%</p>
                    <p className="text-xs opacity-90">SEO growth</p>
                  </div>
                  <p className="text-sm opacity-90"><span className="text-2xl font-bold">5.2x</span> avg. ROI</p>
                </div>
              </div>
              {["SEO", "Growth", "ROI", "Strategy"].map((chip, i) => (
                <span key={chip}
                  className={`absolute rounded-xl border bg-white px-4 py-2 text-sm font-semibold text-primary shadow-lg ${
                    ["-top-4 left-8", "top-10 -right-4", "top-1/2 -right-8", "-bottom-4 right-16"][i]
                  }`}>{chip}</span>
              ))}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-primary/30 bg-white p-6 shadow-sm">
                  <p className="text-4xl font-bold text-primary">80+</p>
                  <p className="mt-1 text-sm text-muted-foreground">Happy Clients</p>
                </div>
                <div className="rounded-2xl border bg-white p-6 shadow-sm">
                  <p className="text-4xl font-bold text-primary">2023</p>
                  <p className="mt-1 text-sm text-muted-foreground">Youth IT Founded</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Separator />

        <Section id="about" eyebrow="About" title="Technology, marketing and business growth">
          <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              {profile.about.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
              <p>{profile.mission}</p>
            </div>
            <div className="space-y-4">
              {profile.pillars.map((p) => (
                <Card key={p.title}>
                  <CardHeader>
                    <CardTitle>{p.title}</CardTitle>
                    <CardDescription>{p.desc}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </Section>

        <Section id="expertise" eyebrow="Expertise" title="SEO, AEO & GEO">
          <div className="grid gap-6 md:grid-cols-3">
            {profile.seoTerms.map((t) => (
              <Card key={t.title}>
                <CardHeader>
                  <CardTitle>{t.title}</CardTitle>
                  <CardDescription>{t.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {Object.entries(profile.skills).map(([group, items]) => (
              <div key={group}>
                <h3 className="mb-3 font-semibold">{group}</h3>
                <div className="flex flex-wrap gap-2">
                  {items.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="work" eyebrow="Client work" title="Selected projects">
          <Suspense fallback={<p className="text-muted-foreground">Loading work…</p>}>
            <WorkList />
          </Suspense>
        </Section>

        <Section id="reels" eyebrow="Reels" title="Client reels" className="bg-orange-50 dark:bg-orange-950/30">
          <Suspense fallback={<p className="text-muted-foreground">Loading reels…</p>}>
            <ReelsList />
          </Suspense>
        </Section>

        <Section id="products" eyebrow="Products" title="Projects I have built">
          <div className="grid gap-6 md:grid-cols-2">
            {profile.products.map((p) => (
              <Card key={p.name}>
                <CardHeader>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">{p.type}</p>
                  <CardTitle>{p.name}</CardTitle>
                  <CardDescription>{p.desc}</CardDescription>
                </CardHeader>
                <CardContent>
                  <a href={p.url} target="_blank" rel="noreferrer" className="text-sm underline">{p.url.replace("https://", "")} →</a>
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>

        <Section id="experience" eyebrow="Experience" title="Work history">
          <div className="space-y-8">
            {profile.experience.map((e) => (
              <div key={e.role} className="grid gap-2 border-l-2 border-primary pl-6 md:grid-cols-[1fr_2fr]">
                <div>
                  <h3 className="font-semibold">{e.role}</h3>
                  <p className="text-sm text-muted-foreground">{e.org}</p>
                  <p className="text-sm text-muted-foreground">{[e.period, e.location].filter(Boolean).join(" · ")}</p>
                </div>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {e.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="education" eyebrow="Education" title="Academic background">
          <div className="grid gap-6 md:grid-cols-2">
            {profile.education.map((e) => (
              <Card key={e.degree}>
                <CardHeader>
                  <CardTitle>{e.degree}</CardTitle>
                  <CardDescription>{e.school} · {e.place}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">{e.note}</CardContent>
              </Card>
            ))}
          </div>
        </Section>

        <Section id="leadership" eyebrow="Leadership" title={profile.leadership.org}>
          <p className="mb-6 text-muted-foreground">{profile.leadership.philosophy}</p>
          <div className="grid gap-4 md:grid-cols-5">
            {profile.leadership.roles.map((r) => (
              <Card key={r.year}>
                <CardHeader>
                  <p className="text-xs text-muted-foreground">{r.year}</p>
                  <CardTitle className="text-base">{r.role}</CardTitle>
                </CardHeader>
              </Card>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted-foreground">{profile.leadership.zrr}</p>
        </Section>

        <Section id="vision" eyebrow="Vision" title="Where I am heading">
          <p className="max-w-3xl text-lg text-muted-foreground">{profile.vision}</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profile.values.map((v) => (
              <Card key={v.title}>
                <CardHeader>
                  <CardTitle className="text-base">{v.title}</CardTitle>
                  <CardDescription>{v.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {profile.initiatives.map((i) => (
              <Card key={i.name}>
                <CardHeader>
                  <CardTitle className="text-base">{i.name}</CardTitle>
                  <CardDescription>{i.desc}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </Section>

        <Section id="contact" eyebrow="Contact" title="Let's build something together">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="text-muted-foreground">
              <p>{profile.location}</p>
              <p>Business inquiries and collaborations welcome.</p>
            </div>
            <a href={`mailto:${profile.contactEmail}`} className={buttonVariants({ size: "lg" })}>Email me</a>
          </div>
        </Section>
      </main>

      <SiteFooter />
    </div>
  );
}
