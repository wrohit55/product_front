import { WorkGrid } from "@/components/work-grid";
import { PageIntro, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getProjects } from "@/lib/api";
import { connection } from "next/server";
import { Suspense } from "react";

async function WorkPageInner() {
  await connection();
  const projects = getProjects();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <PageIntro eyebrow="Client work" title="Selected projects">
        Campaigns, websites and reels delivered for businesses across Nepal.
      </PageIntro>
      <main className="mx-auto max-w-6xl px-6 py-14">
        <WorkGrid projects={projects} />
      </main>
      <SiteFooter />
    </div>
  );
}

export default function WorkPage(props: any) {
  return (
    <Suspense fallback={<p className="p-10 text-center text-muted-foreground">Loading…</p>}>
      <WorkPageInner {...props} />
    </Suspense>
  );
}
