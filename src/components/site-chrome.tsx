import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { profile } from "@/lib/site";

const NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Expertise", href: "/#expertise" },
  { label: "Work", href: "/work" },
  { label: "Reels", href: "/#reels" },
  { label: "Blog", href: "/blog" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact", href: "/#contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">R</span>
          <span>
            <span className="block font-bold leading-none">{profile.name}</span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-widest text-primary">Digital Marketing Strategist</span>
          </span>
        </Link>
        <ul className="hidden gap-5 text-sm lg:flex">
          {NAV.map((n) => (
            <li key={n.label}>
              <Link href={n.href} className="text-muted-foreground hover:text-foreground">{n.label}</Link>
            </li>
          ))}
        </ul>
        <Link href="/#contact" className={buttonVariants({ size: "sm" })}>Let&apos;s talk →</Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t py-8 text-center text-sm text-muted-foreground">
      © 2026 {profile.name} · {profile.brand}
    </footer>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="border-b">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-6xl">{title}</h1>
        {children && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{children}</p>}
      </div>
    </section>
  );
}
