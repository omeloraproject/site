import Link from "next/link";
import { ProjectCard as SunriseProjectCard } from "@omelora/sunrise/project-card";
import type { ProjectSummary } from "@/lib/projects";
import { registerUrl } from "@/lib/fundraise";
import { teamOrg } from "@/lib/orgs";
import "./project-card.css";

export type CardTeam = { id: string; name: string; slug: string; logoUrl: string | null };

/** Sunrise's project card, filled from a site project. Used on the homepage and the Projects page. */
export function ProjectCard({ project: p, teams, small }: { project: ProjectSummary; teams: CardTeam[]; small?: boolean }) {
  return (
    <SunriseProjectCard
      as="li"
      small={small}
      link={Link}
      href={`/projects/${p.slug}`}
      title={p.cardTitle}
      summary={p.cardSummary}
      imageUrl={p.imageUrl}
      teams={teams.map(teamOrg)}
      startTeamHref={p.signUpOpen ? registerUrl(p.slug) : null}
    />
  );
}
