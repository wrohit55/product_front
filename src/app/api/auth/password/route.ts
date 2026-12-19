import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/server/db";
import { getSessionUser } from "@/server/session";

/** Lets a logged-in user change their own password after confirming the current one. */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ detail: "Log in first." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const current = String(body.current_password ?? "");
  const next = String(body.new_password ?? "");

  if (next.length < 8) return NextResponse.json({ detail: "New password must be at least 8 characters." }, { status: 400 });
  if (next === current) return NextResponse.json({ detail: "New password must be different from the current one." }, { status: 400 });

  const row = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(user.id) as { password_hash: string } | undefined;
  if (!row) return NextResponse.json({ detail: "Account not found." }, { status: 404 });
  if (!(await bcrypt.compare(current, row.password_hash))) {
    return NextResponse.json({ detail: "Current password is wrong." }, { status: 400 });
  }

  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(await bcrypt.hash(next, 10), user.id);
  return NextResponse.json({ detail: "Password changed." });
}
