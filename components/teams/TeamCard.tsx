import Link from "next/link";
import type { TeamCard as TeamCardData } from "@/lib/teams";
import { TeamAvatar } from "./TeamAvatar";

export function TeamCard({ team }: { team: TeamCardData }) {
  const href = `/teams/${team.slug}`;
  const photo = team.coverUrl || team.logoUrl;
  const project = team.current?.project;

  return (
    <li className="oh-card">
      <Link className="oh-photo" href={href} tabIndex={-1} aria-hidden="true">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="flex h-full items-center justify-center">
            <TeamAvatar id={team.id} name={team.name} logoUrl={null} size="lg" />
          </span>
        )}
      </Link>
      <h3><Link href={href}>{team.name}</Link></h3>
      <p className="oh-card-summary">{[team.organizationName, team.location].filter(Boolean).join(" · ")}</p>
      <p className="oh-card-teams">
        {project ? <><span>Supporting:</span>{" "}<Link href={`/projects/${project.slug}`}>{project.cardTitle || project.name} →</Link></> : "Between projects"}
      </p>
    </li>
  );
}
