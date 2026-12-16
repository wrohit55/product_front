import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/server/db";
import { createSession } from "@/server/session";

export async function POST(req: Request) {
  const { username, password } = await req.json().catch(() => ({ username: "", password: "" }));
  const user = db
    .prepare("SELECT id, username, role, verified, password_hash FROM users WHERE username = ?")
    .get(String(username ?? "")) as
    | { id: number; username: string; role: string; verified: number; password_hash: string }
    | undefined;

  const ok = user && (await bcrypt.compare(String(password ?? ""), user.password_hash));
  if (!user || !ok) return NextResponse.json({ detail: "Wrong username or password." }, { status: 401 });
  if (!user.verified) return NextResponse.json({ detail: "Verify your email before logging in." }, { status: 403 });

  await createSession({ id: user.id, username: user.username, role: user.role });
  return NextResponse.json({ username: user.username, role: user.role });
}
