import { PublicPageHeader, typography } from "@omelora/sunrise";
import type { Metadata } from "next";
import { getPublicProjects, type ProjectSummary } from "@/lib/projects";
import { getPublicParticipations } from "@/lib/teams";
import { ProjectCard, type CardTeam } from "@/components/project-card";
import "../site-pages.css";
import "./projects-page.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/projects" },
  title: "Projects | Omelora",
  description: "Pick an Omelora education project, sign up your club, and we'll help you plan a fundraiser for it.",
};

export default async function ProjectsPage() {
  const [projects, entries] = await Promise.all([getPublicProjects(), getPublicParticipations().catch(() => [])]);
  const teamsByProject: Record<string, CardTeam[]> = {};
  for (const e of entries) {
    const list = (teamsByProject[e.projectId] ??= []);
    if (!list.some((t) => t.slug === e.team.slug)) list.push(e.team);
  }
  const finished = projects.filter((p) => p.status === "Completed");
  // Projects clubs can join today come first.
  const current = projects.filter((p) => p.status !== "Completed").sort((a, b) => Number(b.signUpOpen) - Number(a.signUpOpen));
  const list = (items: ProjectSummary[]) => (
    <ul className="oh-projects is-four">
      {items.map((project) => <ProjectCard small key={project.id} project={project} teams={teamsByProject[project.id] ?? []} />)}
    </ul>
  );

  return (
    <main>
      <PublicPageHeader
  title="Projects"
  description="Pick a project, sign up your club, and we'll help you plan a fundraiser for it."
/>
      <div className="sr-public-content sp-wrap pj-lists">
        {projects.length === 0 && <p>New projects are coming soon.</p>}
        {current.length > 0 && <section aria-labelledby="current-heading"><h2 id="current-heading" className={typography.sectionTitle}>Happening now</h2>{list(current)}</section>}
        {finished.length > 0 && <section aria-labelledby="finished-heading"><h2 id="finished-heading" className={typography.sectionTitle}>What we&apos;ve done so far</h2>{list(finished)}</section>}
      </div>
    </main>
  );
}
