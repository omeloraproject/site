import Link from "next/link";
import { PhotoCard } from "@omelora/sunrise/photo-card";
import type { TeamCard as TeamCardData } from "@/lib/teams";
import { TeamAvatar } from "./TeamAvatar";

export function TeamCard({ team }: { team: TeamCardData }) {
  const href = `/teams/${team.slug}`;
  const photo = team.coverUrl || team.logoUrl;
  const project = team.current?.project;

  return (
    <PhotoCard
      as="li"
      small
      link={Link}
      href={href}
      title={team.name}
      text={[team.organizationName, team.location].filter(Boolean).join(" · ")}
      imageUrl={photo}
      placeholder={<TeamAvatar id={team.id} name={team.name} logoUrl={null} size="lg" />}
    >
      {project ? <span>Supporting: <Link href={`/projects/${project.slug}`}>{project.cardTitle || project.name} →</Link></span> : "Between projects"}
    </PhotoCard>
  );
}
