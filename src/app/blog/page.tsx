import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { listPosts } from "@/server/posts";
import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: "Blog: SEO, AEO, GEO and digital marketing insights",
  description: "Practical articles on SEO, answer engine optimization, generative engine optimization, paid social and building digital growth in Nepal.",
  alternates: { canonical: `${SITE_URL}/blog` },
};

async function BlogIndexInner() {
  await connection();
  const posts = listPosts({ publishedOnly: true });
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <PageIntro eyebrow="Blog" title="Notes on marketing, search and technology">
        Practical writing on SEO, AEO and GEO, paid social, web development and building a business in Nepal.
      </PageIntro>
      <main className="mx-auto max-w-6xl px-6 py-14">
        {posts.length === 0 ? (
          <p className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">No posts yet. Check back soon.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                <Card className="h-full overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
                  {p.cover_image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover_image} alt="" className="aspect-[16/9] w-full object-cover" />
                  )}
                  <CardHeader>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      {new Date(p.published_at.replace(" ", "T") + "Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}
                    </p>
                    <CardTitle className="text-xl group-hover:text-primary">{p.title}</CardTitle>
                    <CardDescription>{p.excerpt}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <span className="text-sm font-medium text-primary">Read article →</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export default function BlogIndex(props: any) {
  return (
    <Suspense fallback={<p className="p-10 text-center text-muted-foreground">Loading…</p>}>
      <BlogIndexInner {...props} />
    </Suspense>
  );
}
