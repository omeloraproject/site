import { redirect } from "next/navigation";
import { registerUrl } from "@/lib/fundraise";
import { getPublicProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

/** The old "Start a team" form. Clubs sign up in Bridge now. */
export default async function StartTeamPage({ searchParams }: { searchParams: Promise<{ project?: string }> }) {
  const { project: id } = await searchParams;
  const project = id ? (await getPublicProjects().catch(() => [])).find((p) => p.id === id) : null;
  redirect(project ? registerUrl(project.slug) : "/clubs");
}
