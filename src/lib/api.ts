import { listProjects } from "@/server/projects";

export type WorkProject = {
  id: number;
  client_name: string;
  client_industry: string;
  title: string;
  category: string;
  category_label: string;
  summary: string;
  result: string;
  tags: string[];
  cover_image: string | null;
  reel_video: string | null;
  reels: { id: number; video: string }[];
  portfolio_file: string | null;
  project_url: string;
  year: number;
  is_published?: boolean;
};

/** Published projects, read directly from the database on the server. */
export function getProjects(): WorkProject[] {
  return listProjects({ publishedOnly: true }) as WorkProject[];
}
