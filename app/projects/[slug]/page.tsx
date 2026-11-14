import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { getPersonBySlug } from "@/lib/airtable";
import { getProjectBySlug } from "@/lib/projects";
import { getCreditableTeamProject, getTeamsForProject } from "@/lib/teams";
import { formatUsd } from "@/lib/format";
import { HOLIDAY_CHALLENGE_2026 } from "@/lib/campaigns/holiday-service-challenge-2026";
import { ProjectDonate } from "@/components/projects/ProjectDonate";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { TeamAvatar } from "@/components/teams/TeamAvatar";
import "./project-page.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ v?: string; team?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug).catch(() => null);
  return project
    ? {
        title: `${project.name} | Omelora`,
        description: project.cardSummary ?? project.summary ?? undefined,
        alternates: { canonical: `/projects/${project.slug}` },
        openGraph: project.imageUrl ? { images: [project.imageUrl] } : undefined,
      }
    : { title: "Project not found | Omelora" };
}

/** Campaigns a project belongs to. Each campaign config lists its projects. */
const CAMPAIGNS = [HOLIDAY_CHALLENGE_2026].map((c) => ({ name: c.name, path: c.path, projects: c.projects }));

/** "Country: Uganda District: Budaka …" reads as "Budaka, Uganda". Other locations stay as written. */
function readableLocation(location: string | null): string | null {
  if (!location) return null;
  const field = (key: string) => location.match(new RegExp(`${key}:\\s*(.+?)(?=\\s+[A-Z][\\w-]*:|$)`))?.[1]?.trim();
  const country = field("Country");
  if (!country) return location;
  return [field("District"), country].filter(Boolean).join(", ");
}

/** Story paragraphs without repeats: a line that already appears inside another is dropped. */
function storyParagraphs(parts: (string | null)[]): string[] {
  const clean = parts.map((p) => p?.trim()).filter((p): p is string => Boolean(p));
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return clean.filter((p, i) => !clean.some((other, j) => j !== i && norm(other).includes(norm(p)) && (norm(other) !== norm(p) || j < i)));
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const [{ slug }, { v, team }] = await Promise.all([params, searchParams]);
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  if (project.slug !== slug) {
    const query = new URLSearchParams({ ...(v ? { v } : {}), ...(team ? { team } : {}) }).toString();
    permanentRedirect(`/projects/${project.slug}${query ? `?${query}` : ""}`);
  }

  // ?v=<volunteer slug> credits a volunteer. ?team=<Team Projects id> credits a Team.
  const [volunteer, teamCredit, teams] = await Promise.all([
    v ? getPersonBySlug(v).catch(() => null) : null,
    team ? getCreditableTeamProject(team, project.id) : null,
    getTeamsForProject(project.id),
  ]);
  const completed = project.status === "Completed";
  const place = [project.centerName, readableLocation(project.centerLocation)].filter(Boolean).join(" · ");
  const campaign = CAMPAIGNS.find((c) => c.projects.some((p) => p.projectId === project.id));
  const designation = campaign?.projects.find((p) => p.projectId === project.id)?.designation ?? null;
  const supportingName = teamCredit ? teamCredit.teamName : volunteer ? `${volunteer.firstName || volunteer.displayName}'s drive` : null;
  const story = storyParagraphs([project.cardSummary, project.summary, project.description]);

  return (
    <main className="pp">
      <header className="pp-head">
        <h1 className="page-title">{project.name}</h1>
        {place && <p className="pp-place">{place}</p>}
        {campaign && (
          <p className="pp-campaign">
            <Link href={campaign.path}>Part of the {campaign.name} →</Link>
          </p>
        )}
      </header>

      <ProjectGallery photos={project.photos} title={project.name} />

      {(story.length > 0 || project.centerDescription || project.impactReport) && (
        <section className="pp-section pp-story" aria-label="About this project">
          {story.map((p, i) => <p key={i}>{p}</p>)}
          {project.centerDescription && <p className="pp-muted">{project.centerDescription}</p>}
          {project.impactReport && (
            <>
              <h2 className="pp-h3">Impact report</h2>
              <p>{project.impactReport}</p>
            </>
          )}
        </section>
      )}

      <ProjectDonate
        projectId={project.id}
        projectSlug={project.slug}
        items={project.items}
        volunteerSlug={volunteer ? v ?? null : null}
        teamProjectId={teamCredit?.id ?? null}
        supportingName={supportingName}
        designation={designation}
        itemsFunded={project.itemsFunded}
        itemsNeeded={project.itemsNeeded}
        amountRaised={project.amountRaised}
        goal={project.goal}
        completed={completed}
        supporterCount={project.supporterCount}
        supporters={project.supporters}
      />

      {/* Project updates: shown once Airtable stores dated updates. Fulfillment stages are not turned into dated events. */}

      <section className="pp-section" aria-labelledby="teams-heading">
        <h2 id="teams-heading" className="pp-h2">Teams</h2>
        {teams.length > 0 ? (
          <ul className="pp-rows">
            {teams.map((p) => (
              <li key={p.id}>
                <Link href={`/teams/${p.team.slug}`} className="pp-row">
                  <TeamAvatar id={p.team.id} name={p.team.name} logoUrl={p.team.logoUrl} size="sm" />
                  <span className="pp-row-main">
                    <strong>{p.team.name}</strong>
                    {(p.team.organizationName || p.team.location) && <span className="pp-muted">{p.team.organizationName || p.team.location}</span>}
                  </span>
                  {p.raised > 0 && <span className="pp-row-side">{formatUsd(p.raised)} raised</span>}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pp-muted">{completed ? "No teams supported this project." : "No teams yet."}</p>
        )}
        {!completed && <p className="pp-link"><Link href={`/teams/new?project=${project.id}`}>Start a team for this project →</Link></p>}
      </section>

      {project.activities.length > 0 && (
        <section className="pp-section" aria-labelledby="volunteer-heading">
          <h2 id="volunteer-heading" className="pp-h2">Volunteer</h2>
          <ul className="pp-rows">
            {project.activities.map((activity) => (
              <li key={activity.id}>
                <a href={activity.url} className="pp-row">
                  <span className="pp-row-main">
                    <strong>{activity.title}</strong>
                    <span className="pp-muted">{[activity.track, activity.where].filter(Boolean).join(" · ") || "Volunteer activity"}</span>
                  </span>
                  <span className="pp-row-side" aria-hidden>→</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
