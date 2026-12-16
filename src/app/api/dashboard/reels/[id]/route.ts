import { NextResponse } from "next/server";
import { requireOwner } from "@/server/auth";
import { deleteReel } from "@/server/reels";

type Ctx = { params: Promise<{ id: string }> };

/** Removes one reel and its video file. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const auth = await requireOwner();
  if ("error" in auth) return auth.error;
  const ok = await deleteReel(Number((await params).id));
  if (!ok) return NextResponse.json({ detail: "Not found." }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
