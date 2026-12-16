import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/server/session";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center text-muted-foreground">Loading dashboard…</p>}>
      <DashboardGate />
    </Suspense>
  );
}

async function DashboardGate() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "owner") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/40 p-6 text-center">
        <div>
          <h1 className="text-xl font-semibold">No dashboard access</h1>
          <p className="mt-2 text-muted-foreground">This account can’t manage the portfolio. Ask the site owner for access.</p>
        </div>
      </main>
    );
  }
  return <DashboardClient username={user.username} />;
}
