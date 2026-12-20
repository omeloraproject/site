import { Breadcrumbs, PageTitle, Card, buttonClasses, typography } from "@omelora/sunrise";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgIcon } from "@omelora/sunrise/org-link";
import { getProjectBySlug, getPublicProjects, type ProjectPage as Project } from "@/lib/projects";
import { getTeamsForProject } from "@/lib/teams";
import { clubFromCode, FUNDRAISE_URL } from "@/lib/fundraise";
import { PROJECT_FUNDS } from "@/lib/project-funds";
import { formatUsd } from "@/lib/format";
import { readableLocation, teamOrg } from "@/lib/orgs";
import { HOLIDAY_CHALLENGE_2026 } from "@/lib/campaigns/holiday-service-challenge-2026";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { SITE } from "@/lib/data";
import { ShareButton } from "@/components/projects/ShareButton";
import { RegistrationModal } from "@/components/projects/RegistrationModal";
import "./project-page.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ club?: string; team?: string; register?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, { club: code }] = await Promise.all([params, searchParams]);
  const [project, club] = await Promise.all([getProjectBySlug(slug).catch(() => null), clubFromCode(code)]);
  return project
    ? {
        // A club's own link greets the club when someone shares it in a message.
        title: club && project.signUpOpen ? `${club.name}, let's fundraise together!` : `${project.name} | Omelora`,
        description: project.cardSummary ?? project.summary ?? undefined,
        alternates: { canonical: `/projects/${project.slug}` },
        openGraph: project.imageUrl ? { images: [project.imageUrl] } : undefined,
      }
    : { title: "Project not found | Omelora" };
}

const COMMUNITY_PHOTOS = [
  { src: "club-1", alt: "Students hosting a fundraiser" },
  { src: "club-2", alt: "Student volunteers at their fundraising table" },
  { src: "club-3", alt: "Members of a student service club" },
  { src: "community-3", alt: "Community members gathered outdoors" },
];

const CONTACT_EMAIL = HOLIDAY_CHALLENGE_2026.contactEmail;

/** Campaigns a project belongs to. Each campaign config lists its projects. */


/** Story paragraphs without repeats: a line that already appears inside another is dropped. */
function storyParagraphs(parts: (string | null)[]): string[] {
  const clean = parts.map((p) => p?.trim()).filter((p): p is string => Boolean(p));
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return clean.filter((p, i) => !clean.some((other, j) => j !== i && norm(other).includes(norm(p)) && (norm(other) !== norm(p) || j < i)));
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const code = query.team ?? query.club;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  if (project.slug !== slug) {
    const preserved = new URLSearchParams();
    if (query.club) preserved.set("club", query.club);
    if (query.team) preserved.set("team", query.team);
    if (query.register) preserved.set("register", query.register);
    const suffix = preserved.toString();
    permanentRedirect(`/projects/${project.slug}${suffix ? "?" + suffix : ""}`);
  }

  const [teams, all] = await Promise.all([
    getTeamsForProject(project.id), getPublicProjects().catch(() => []),
  ]);
  // Finished projects at the same center show people that what they raise gets there.
  const before = all.filter((p) => p.id !== project.id && p.status === "Completed" && p.center && p.center.id === project.center?.id);
  const [lead, ...rest] = storyParagraphs([project.cardSummary, project.summary, project.description]);
  const percent = project.goal > 0 ? Math.min(100, Math.round((project.amountRaised / project.goal) * 100)) : 0;
  const funds = PROJECT_FUNDS[project.id] ?? [];
  const registrationUrl = `${FUNDRAISE_URL}/register/${encodeURIComponent(project.slug)}${code ? `?team=${encodeURIComponent(code)}` : ""}`;

  return (
    <>
      <Breadcrumbs items={[
        { label: "Projects", href: "/projects" },
        { label: project.name },
      ]} />
      <main className="ps pd">
        <div className="pd-container">
          <div className="pd-grid">
          <header className="pd-heading">
            <PageTitle>{project.name}</PageTitle>
            <p>{[project.centerName, readableLocation(project.centerLocation)].filter(Boolean).join(" · ")}</p>
          </header>

            <div className="pd-visual">
              <ProjectGallery photos={project.photos} title={project.name} />
              <p className="pd-organizer">Organized by <Link href="/about">Omelora</Link></p>
              {project.goal > 0 && (
                <section className="pd-progress" aria-label="Fundraising progress">
                  <div className="pd-progress-line">
                    <div>
                      <strong>{formatUsd(project.amountRaised)}</strong>
                      <span>{project.supporterCount} {project.supporterCount === 1 ? "supporter" : "supporters"}</span>
                    </div>
                    <span>{percent}% of {formatUsd(project.goal)} goal</span>
                  </div>
                  <div className="ps-bar" role="progressbar" aria-label="Money raised" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                    <span style={{ width: `${percent}%` }} />
                  </div>
                </section>
              )}

            </div>

            <aside className="pd-sidebar" id="register">
              <Card variant="outline" className="pd-unified-card">
                <div className="pd-actions">
                  {project.signUpOpen && (
                    <RegistrationModal
                      projectName={project.name}
                      registrationUrl={registrationUrl}
                    />
                  )}
                  {project.status !== "Completed" && (
                    <a className={buttonClasses({ variant: "outline", size: "lg" })} href={SITE.hero.donateLink}>Donate</a>
                  )}
                  <ShareButton label="Share project" size="lg" />
                </div>

                {project.signUpOpen && <p className="pd-muted"><a href={`${FUNDRAISE_URL}/signin`}>View your club&apos;s fundraiser</a></p>}
                {project.status === "Completed" && <p className="pd-muted">This project is complete. Thank you to everyone who helped.</p>}
              <hr />
              <section className="pd-project-info">
                <h2 className={typography.sectionTitle}>Project details</h2>
                <div className="pd-stats">
                  {project.clubTarget > 0 && <div><strong>{project.clubTarget}</strong><small>Club target</small></div>}
                  {project.goal > 0 && project.clubTarget > 0 && <div><strong>{formatUsd(Math.ceil(project.goal / project.clubTarget))}</strong><small>Suggested club goal</small></div>}
                  {project.dates && <div><strong>{project.dates}</strong><small>Fundraising period</small></div>}
                </div>


              </section>

              <hr />
              <section className="pd-community">
                <h2 className={typography.sectionTitle}>Our community</h2>
                <div className="pd-community-grid">
                  {COMMUNITY_PHOTOS.map(photo => (
                    <Image
                      key={photo.src}
                      src={`/images/clubs/${photo.src}.webp`}
                      alt={photo.alt}
                      width={320}
                      height={240}
                    />
                  ))}
                </div>
              </section>

              {project.supporters.length > 0 && (
                <section className="pd-supporters"><hr />
                  <h2 className={typography.sectionTitle}>Recent supporters</h2>
                  <ul>
                    {[...project.supporters].sort((a, b) => b.date.localeCompare(a.date)).map(supporter => (
                      <li key={supporter.id}>
                        <span className="pd-supporter-avatar">{supporter.name.charAt(0).toUpperCase()}</span>
                        <span>{supporter.name}</span>
                        <strong>{formatUsd(supporter.amount)}</strong>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {project.signUpOpen && (
                <section className="pd-next"><hr />
                  <h2 className={typography.sectionTitle}>What happens next</h2>
                  <ol>
                    <li><strong>Plan your fundraiser</strong><p>We'll help you pick an idea and a date.</p></li>
                    <li><strong>Host your fundraiser</strong><p>Get a fundraising page and a poster to share.</p></li>
                    <li><strong>Send in what you raised</strong><p>See what your club helped make possible.</p></li>
                  </ol>
                </section>
              )}
              </Card>
            </aside>

            <article className="ps-more pd-details">
        <section className="ps-section" id="teams" aria-labelledby="teams-heading">
          <h2 id="teams-heading" className={typography.sectionTitle}>Clubs on this project</h2>
          {teams.length > 0 ? (
            <ul className="ps-clubs">
              {teams.map((p) => (
                <li key={p.id}>
                  <a className="ps-row" href={p.giveUrl ?? `/teams/${p.team.slug}`}>
                    <OrgIcon {...teamOrg(p.team)} size={40} />
                    <span className="ps-row-main"><strong>{p.team.name}</strong>{p.giveUrl && <small>See their fundraiser</small>}</span>
                    {p.raised > 0 && <span className="ps-row-side">{formatUsd(p.raised)}</span>}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ps-muted">{project.signUpOpen ? <>No clubs yet. <a href="#register">Sign up yours</a> and be the first!</> : "No clubs are listed for this project."}</p>
          )}
        </section>


              {(lead || rest.length > 0) && (
                <section className="ps-section">
                  <h2 className={typography.sectionTitle}>About this project</h2>
                  {[lead, ...rest].filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </section>
              )}

        {funds.length > 0 && (
          <section className="ps-section" aria-labelledby="funds-heading">
            <h2 id="funds-heading" className={typography.sectionTitle}>Where the money goes</h2>
            <ul className="ps-funds">
              {funds.map((f) => (
                <li key={f.use}>
                  <span className="ps-funds-use">{f.use}{f.detail && <small>{f.detail}</small>}</span>
                  <span className="ps-funds-amt">{formatUsd(f.amount)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="ps-section" aria-labelledby="who-heading">
          <h2 id="who-heading" className={typography.sectionTitle}>Who we are</h2>
          <p>Omelora is run by students. We find what keeps kids at a learning center from learning. Then clubs like yours raise the money to fix it, and we bring it to the center.</p>
        </section>

        {before.length > 0 && (
          <section className="ps-section" aria-labelledby="before-heading">
            <h2 id="before-heading" className={typography.sectionTitle}>What clubs already did here</h2>
            <ul className="ps-clubs">
              {before.map((p) => (
                <li key={p.id}>
                  <Link className="ps-row" href={`/projects/${p.slug}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.imageUrl && <img className="ps-row-photo" src={p.imageUrl} alt="" loading="lazy" />}
                    <span className="ps-row-main"><strong>{p.name}</strong>{p.cardSummary && <small>{p.cardSummary}</small>}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {project.impactReport && Number.isNaN(Number(project.impactReport)) && (
          <section className="ps-section" aria-labelledby="impact-heading">
            <h2 id="impact-heading" className={typography.sectionTitle}>What it did</h2>
            <p>{project.impactReport}</p>
          </section>
        )}

        {project.activities.length > 0 && (
          <section className="ps-section" aria-labelledby="volunteer-heading">
            <h2 id="volunteer-heading" className={typography.sectionTitle}>Other ways to help</h2>
            <ul className="ps-clubs">
              {project.activities.map((activity) => (
                <li key={activity.id}>
                  <a href={activity.url} className="ps-row">
                    <span className="ps-row-main"><strong>{activity.title}</strong><small>{[activity.track, activity.where].filter(Boolean).join(" · ") || "Volunteer activity"}</small></span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="ps-section" id="contact" aria-labelledby="contact-heading">
          <h2 id="contact-heading" className={typography.sectionTitle}>Questions?</h2>
          <p>Email <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(project.name)}`}>{CONTACT_EMAIL}</a>.</p>
        </section>
            </article>
          </div>
        </div>
    </main>
    </>
  );
}
