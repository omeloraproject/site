import { redirect } from "next/navigation";
import { getPublicProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

/** The old "Start a team" form. Clubs sign up on a project's page now. */
export default async function StartTeamPage({ searchParams }: { searchParams: Promise<{ project?: string }> }) {
  const { project: id } = await searchParams;
  const project = id ? (await getPublicProjects().catch(() => [])).find((p) => p.id === id) : null;
  redirect(project ? `/projects/${project.slug}#register` : "/projects");
}
