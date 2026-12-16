"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function VerifyCard() {
  const { token } = useParams<{ token: string }>();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!cancelled) setResult({ ok: res.ok, text: body.detail ?? (res.ok ? "Verified." : "Verification failed.") });
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-6">
      <Card className="w-full max-w-sm text-center">
        <CardHeader>
          <CardTitle>{result ? (result.ok ? "You're verified" : "Verification failed") : "Verifying…"}</CardTitle>
          <CardDescription>{result?.text ?? "Please wait a moment."}</CardDescription>
        </CardHeader>
        {result && (
          <CardContent>
            <Link href="/login" className="text-sm underline">Go to log in</Link>
          </CardContent>
        )}
      </Card>
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<p className="p-6 text-center">Verifying…</p>}>
      <VerifyCard />
    </Suspense>
  );
}
