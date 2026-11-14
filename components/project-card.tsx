import Link from "next/link";
import type { ProjectSummary } from "@/lib/projects";
import "./project-card.css";

export type CardTeam = { name: string; slug: string };

/** Project card used on the homepage and the Projects page. */
export function ProjectCard({ project: p, teams }: { project: ProjectSummary; teams: CardTeam[] }) {
  const href = `/projects/${p.slug}`;
  const acceptsTeams = p.status !== "Completed";
  return (
    <li className="oh-card">
      <Link className="oh-photo" href={href} tabIndex={-1} aria-hidden="true">
        {p.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.imageUrl} alt="" loading="lazy" decoding="async" />
        )}
      </Link>
      <h3><Link href={href}>{p.cardTitle}</Link></h3>
      <p className="oh-card-summary">{p.cardSummary}</p>
      <p className="oh-card-teams">{(teams.length > 0 || acceptsTeams) && <>
        {teams.length > 0
          ? <><span>Teams:</span>{" "}{teams.map((c, k) => <span key={c.slug}>{k > 0 && ", "}<Link href={`/teams/${c.slug}`}>{c.name}{k === teams.length - 1 && " →"}</Link></span>)}</>
          : <Link href={`/teams/new?project=${p.id}`}>Be the first to fund this project →</Link>}
      </>}</p>
    </li>
  );
}
