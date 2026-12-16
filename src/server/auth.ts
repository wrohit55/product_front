import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "./session";

/** Returns the owner session, or a ready error response. */
export async function requireOwner(): Promise<{ user: SessionUser } | { error: NextResponse }> {
  const user = await getSessionUser();
  if (!user) return { error: NextResponse.json({ detail: "Log in first." }, { status: 401 }) };
  if (user.role !== "owner") return { error: NextResponse.json({ detail: "This account cannot manage the portfolio." }, { status: 403 }) };
  return { user };
}
