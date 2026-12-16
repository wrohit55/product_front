import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { db } from "@/server/db";
import { sendVerificationEmail } from "@/server/mail";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const username = String(body.username ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) return NextResponse.json({ detail: "Username: 3–30 letters, numbers, . _ -" }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ detail: "Enter a valid email." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ detail: "Password must be at least 8 characters." }, { status: 400 });

  const taken = db.prepare("SELECT 1 FROM users WHERE username = ? OR email = ?").get(username, email);
  if (taken) return NextResponse.json({ detail: "That username or email is already registered." }, { status: 409 });

  // The first account created becomes the owner; everyone else is a viewer.
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  const role = n === 0 ? "owner" : "viewer";
  const token = randomBytes(32).toString("hex");
  db.prepare(
    "INSERT INTO users (username, email, password_hash, role, verified, verify_token) VALUES (?, ?, ?, ?, 0, ?)",
  ).run(username, email, await bcrypt.hash(password, 10), role, token);

  const link = `${new URL(req.url).origin}/verify/${token}`;
  await sendVerificationEmail(email, username, link);
  return NextResponse.json({ detail: "Account created. Check your email to verify." }, { status: 201 });
}
