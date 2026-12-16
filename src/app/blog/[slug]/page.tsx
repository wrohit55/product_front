import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ArticleBody } from "@/components/blog/article-body";
import { getPostBySlug, parseBody, seoDescription } from "@/server/posts";
import { profile, SITE_URL } from "@/lib/site";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  const description = seoDescription(post);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const image = post.cover_image ? new URL(post.cover_image, SITE_URL).toString() : undefined;
  return {
    title: post.title,
    description,
    alternates: { canonical: url },
    authors: [{ name: post.author || profile.name }],
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url,
      siteName: profile.name,
      publishedTime: new Date(post.published_at.replace(" ", "T") + "Z").toISOString(),
      modifiedTime: new Date((post.updated_at || post.published_at).replace(" ", "T") + "Z").toISOString(),
      authors: [post.author || profile.name],
      images: image ? [{ url: image, alt: post.title }] : undefined,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title: post.title, description, images: image ? [image] : undefined },
  };
}

export default function BlogPost(props: { params: Params }) {
  return (
    <Suspense fallback={<p className="p-10 text-center text-muted-foreground">Loading article…</p>}>
      <BlogPostInner {...props} />
    </Suspense>
  );
}

async function BlogPostInner({ params }: { params: Params }) {
  await connection();
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const published = new Date(post.published_at.replace(" ", "T") + "Z");
  const modified = new Date((post.updated_at || post.published_at).replace(" ", "T") + "Z");
  const dateLabel = published.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const url = `${SITE_URL}/blog/${post.slug}`;
  const description = seoDescription(post);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    datePublished: published.toISOString(),
    dateModified: modified.toISOString(),
    author: { "@type": "Person", name: post.author || profile.name, url: SITE_URL },
    publisher: { "@type": "Organization", name: "Youth IT", url: SITE_URL },
    image: post.cover_image ? [new URL(post.cover_image, SITE_URL).toString()] : undefined,
    wordCount: post.body.trim().split(/\s+/).length,
    timeRequired: `PT${post.reading_minutes}M`,
    inLanguage: "en",
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <article className="mx-auto max-w-3xl px-6 py-14">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-foreground">Home</Link></li>
            <li aria-hidden>/</li>
            <li><Link href="/blog" className="hover:text-foreground">Blog</Link></li>
            <li aria-hidden>/</li>
            <li className="truncate text-foreground" aria-current="page">{post.title}</li>
          </ol>
        </nav>

        <header className="mt-8">
          <p className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <time dateTime={published.toISOString()}>{dateLabel}</time>
            <span aria-hidden>·</span>
            <span>{post.reading_minutes} min read</span>
            <span aria-hidden>·</span>
            <span>By {post.author || profile.name}</span>
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight md:text-5xl">{post.title}</h1>
          <p className="mt-5 text-xl text-muted-foreground">{description}</p>
        </header>

        {post.cover_image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover_image} alt={post.title} className="mt-10 w-full rounded-2xl object-cover" />
        )}

        <div className="mt-10">
          <ArticleBody blocks={parseBody(post.body)} title={post.title} />
        </div>

        <footer className="mt-14 rounded-2xl border bg-background p-6">
          <p className="font-semibold">{post.author || profile.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">Founder &amp; CEO of Youth IT · digital marketing, SEO, AEO and GEO · {profile.location}</p>
          <Link href="/#contact" className="mt-4 inline-block text-sm font-medium text-primary underline underline-offset-4">Work with me →</Link>
        </footer>
      </article>
      <SiteFooter />
    </div>
  );
}
