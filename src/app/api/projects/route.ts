import { NextResponse, connection } from "next/server";
import { listProjects } from "@/server/projects";

export async function GET() {
  await connection();
  return NextResponse.json(listProjects({ publishedOnly: true }));
}
