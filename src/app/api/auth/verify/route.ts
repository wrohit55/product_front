import { NextResponse } from "next/server";
import { db } from "@/server/db";

export async function POST(req: Request) {
  const { token } = await req.json().catch(() => ({ token: "" }));
  if (!token || typeof token !== "string") return NextResponse.json({ detail: "Invalid link." }, { status: 400 });
  const row = db.prepare("SELECT id FROM users WHERE verify_token = ?").get(token) as { id: number } | undefined;
  if (!row) return NextResponse.json({ detail: "This link is invalid or was already used." }, { status: 400 });
  db.prepare("UPDATE users SET verified = 1, verify_token = NULL WHERE id = ?").run(row.id);
  return NextResponse.json({ detail: "Email verified. You can log in now." });
}
