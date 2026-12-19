import Link from "next/link";
import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-7xl font-bold tracking-tight text-primary sm:text-8xl">404</p>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">This page doesn’t exist</h1>
        <p className="mt-3 text-muted-foreground">
          The link may be broken, or the page may have been moved or removed.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonVariants({ size: "lg" })}>Go to homepage</Link>
          <Link href="/work" className={buttonVariants({ variant: "outline", size: "lg" })}>See my work</Link>
          <Link href="/blog" className={buttonVariants({ variant: "outline", size: "lg" })}>Read the blog</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
