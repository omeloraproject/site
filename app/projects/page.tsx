import type { Metadata } from "next";
import { getPublicProjects } from "@/lib/projects";
import { getPublicParticipations } from "@/lib/teams";
import { PageHero } from "@/components/page-hero";
import { ProjectCard, type CardTeam } from "@/components/project-card";
import "../site-pages.css";
import "./projects-page.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/projects" },
  title: "Projects | Omelora",
  description: "Help provide the resources children need to learn. Sponsor items for Omelora's verified education projects.",
};

export default async function ProjectsPage() {
  const [projects, entries] = await Promise.all([getPublicProjects(), getPublicParticipations().catch(() => [])]);
  const teamsByProject: Record<string, CardTeam[]> = {};
  for (const e of entries) {
    const list = (teamsByProject[e.projectId] ??= []);
    if (!list.some((t) => t.slug === e.team.slug)) list.push({ name: e.team.name, slug: e.team.slug });
  }
  return (
    <main>
      <PageHero title="Projects" />
      <section className="sp-section pt-8">
        <div className="sp-wrap">
          {projects.length === 0 ? (
            <p className="rounded-xl border-2 border-dashed border-border p-6">New projects are coming soon.</p>
          ) : (
            <ul className="oh-projects is-four">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} teams={teamsByProject[project.id] ?? []} />
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
