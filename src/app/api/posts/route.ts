import { NextResponse, connection } from "next/server";
import { listPosts } from "@/server/posts";

export async function GET() {
  await connection();
  return NextResponse.json(listPosts({ publishedOnly: true }));
}
