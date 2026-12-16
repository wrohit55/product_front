import { NextResponse } from "next/server";
import { getSessionUser } from "@/server/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ detail: "Not logged in." }, { status: 401 });
  return NextResponse.json({ username: user.username, role: user.role });
}
