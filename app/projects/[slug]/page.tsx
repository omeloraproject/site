import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { ProjectFeature, type Stat } from "@omelora/sunrise/forms";
import { OrgIcon } from "@omelora/sunrise/org-link";
import { ProjectScene } from "@/components/project-scene";
import "@omelora/sunrise/forms.css";
import { getProjectBySlug, getPublicProjects, type ProjectPage as Project } from "@/lib/projects";
import { getTeamsForProject } from "@/lib/teams";
import { clubFromCode, FUNDRAISE_URL } from "@/lib/fundraise";
import { NONPROFIT_LINE, SPONSOR } from "@/lib/sponsor";
import { PROJECT_FUNDS } from "@/lib/project-funds";
import { ImpactStrip } from "@/components/impact-strip";
import { PartnerLogos } from "@/components/partner-logos";
import { formatUsd } from "@/lib/format";
import { readableLocation, teamOrg } from "@/lib/orgs";
import { HOLIDAY_CHALLENGE_2026 } from "@/lib/campaigns/holiday-service-challenge-2026";
import { ClubSignUp } from "@/components/projects/ClubSignUp";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import "./project-page.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ club?: string }> };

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

/** Students at work. The same photos as the homepage. */
const STUDENTS = [
  { src: "/imgs/how-mobilize.jpg", alt: "Omelora chapter members together at school", caption: "Chapter members at their school", focus: "50% 40%" },
  { src: "/imgs/unicef-fundraiser-1.png", alt: "Three Columbia UNICEF members at their fall fundraiser table", caption: "Columbia UNICEF's fall fundraiser", focus: "50% 45%" },
  { src: "/imgs/how-equip.jpg", alt: "Volunteers running a supply drive table", caption: "Volunteers at a drive in Houston", focus: "50% 40%" },
  { src: "/imgs/nigeria.jpg", alt: "Children in Nigeria holding up their new books", caption: "New books in Nigeria", focus: "50% 50%" },
];

const CONTACT_EMAIL = HOLIDAY_CHALLENGE_2026.contactEmail;

/** Campaigns a project belongs to. Each campaign config lists its projects. */
const CAMPAIGNS = [HOLIDAY_CHALLENGE_2026].map((c) => ({ name: c.name, path: c.path, endDate: c.endDate, projects: c.projects }));

/** Story paragraphs without repeats: a line that already appears inside another is dropped. */
function storyParagraphs(parts: (string | null)[]): string[] {
  const clean = parts.map((p) => p?.trim()).filter((p): p is string => Boolean(p));
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return clean.filter((p, i) => !clean.some((other, j) => j !== i && norm(other).includes(norm(p)) && (norm(other) !== norm(p) || j < i)));
}

/** The right-hand card when clubs can't sign up here. */
function Closed({ project, campaign }: { project: Project; campaign?: { name: string; path: string; open: boolean } }) {
  if (project.status === "Completed") {
    return (
      <div className="ps-done">
        <h2 className="srf-title">We did it!</h2>
        <p className="srf-lede">This project is finished. Thank you to everyone who helped.</p>
        <Link href="/projects">See projects that need clubs</Link>
      </div>
    );
  }
  if (campaign?.open) {
    return (
      <div className="ps-done">
        <h2 className="srf-title">Sign-ups are closed</h2>
        <p className="srf-lede">This project is part of the <Link href={campaign.path}>{campaign.name}</Link>. Your club can still join another project.</p>
        <Link className="srf-button" href="/projects">See projects to join</Link>
      </div>
    );
  }
  return (
    <div className="ps-done">
      <h2 className="srf-title">Sign-ups aren&apos;t open</h2>
      <p className="srf-lede">Want to help with this project? Email us and we&apos;ll tell you how.</p>
      <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(project.name)}`}>{CONTACT_EMAIL}</a>
    </div>
  );
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const [{ slug }, { club: code }] = await Promise.all([params, searchParams]);
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  if (project.slug !== slug) permanentRedirect(`/projects/${project.slug}${code ? `?club=${encodeURIComponent(code)}` : ""}`);

  const [teams, club, all] = await Promise.all([
    getTeamsForProject(project.id), project.signUpOpen ? clubFromCode(code) : null, getPublicProjects().catch(() => []),
  ]);
  // Finished projects at the same center show people that what they raise gets there.
  const before = all.filter((p) => p.id !== project.id && p.status === "Completed" && p.center && p.center.id === project.center?.id);
  const found = CAMPAIGNS.find((c) => c.projects.some((p) => p.projectId === project.id));
  const campaign = found && { ...found, open: new Date() <= new Date(`${found.endDate}T23:59:59-05:00`) };
  const [lead, ...rest] = storyParagraphs([project.cardSummary, project.summary, project.description]);
  const percent = project.goal > 0 ? Math.min(100, Math.round((project.amountRaised / project.goal) * 100)) : 0;
  const funds = PROJECT_FUNDS[project.id] ?? [];
  const stats: Stat[] = [
    ...(project.goal > 0 ? [{ label: "Our goal together", value: formatUsd(project.goal) }] : []),
    ...(project.clubTarget > 0 ? [{ label: "We're looking for", value: `${project.clubTarget} clubs` }] : []),
    ...(project.goal > 0 && project.clubTarget > 0 ? [{ label: "Each club raises about", value: formatUsd(Math.ceil(project.goal / project.clubTarget)) }] : []),
    ...(project.dates ? [{ label: "When clubs fundraise", value: project.dates }] : []),
  ];

  return (
    <main className="ps">
      <div className="ps-hero">
        <ProjectScene />
        <div className="srf-page">
          <div className="ps-top">
            <ProjectFeature
              heading="h1"
              title={project.name}
              place={[project.centerName, readableLocation(project.centerLocation)].filter(Boolean).join(" · ") || null}
              description={lead}
              more={rest.join("\n\n") || null}
              image={project.photos[0] ? { src: project.photos[0].src, alt: "" } : null}
              stats={stats}
            />
            <p className="ps-byline">By <strong>Omelora</strong>, a student-run 501(c)(3) nonprofit removing barriers to education.</p>
            {project.signUpOpen && (
              <section className="srf-card ps-card ps-next" aria-labelledby="next-heading">
                <h2 id="next-heading">What happens next</h2>
                <ol className="ps-steps">
                  <li><h3>Plan it with us</h3><p>Book a short call. We&apos;ll help you pick an idea and a date.</p></li>
                  <li><h3>Hold your fundraiser</h3><p>You get a page to share and a poster to print.</p></li>
                  <li><h3>Send in what you raised</h3><p>Then we&apos;ll show you what it paid for.</p></li>
                </ol>
              </section>
            )}
            <section className="srf-card ps-card ps-signup" id="register" aria-label="Sign up">
              {project.signUpOpen ? <ClubSignUp projectId={project.id} club={club} signInUrl={`${FUNDRAISE_URL}/signin`} /> : <Closed project={project} campaign={campaign} />}
              <p className="ps-trust">Run by students. Fiscally sponsored by {SPONSOR.knownAs}, a 501(c)(3) nonprofit.</p>
            </section>
          </div>
        </div>
      </div>

      <div className="ps-more">
        {funds.length > 0 && (
          <section className="ps-section" aria-labelledby="funds-heading">
            <h2 id="funds-heading">Where the money goes</h2>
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
          <h2 id="who-heading">Who we are</h2>
          <p>Omelora is run by students. We find what keeps kids at a learning center from learning. Then clubs like yours raise the money to fix it, and we bring it to the center.</p>
          <ul className="ps-photos">
            {STUDENTS.map((p) => (
              <li key={p.src}>
                <figure>
                  <div><Image src={p.src} alt={p.alt} fill sizes="(max-width: 860px) 50vw, 260px" style={{ objectPosition: p.focus }} /></div>
                  <figcaption>{p.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <div className="ps-impact"><ImpactStrip /></div>
          <PartnerLogos />
          <p className="ps-nonprofit">{NONPROFIT_LINE}</p>
        </section>

        {before.length > 0 && (
          <section className="ps-section" aria-labelledby="before-heading">
            <h2 id="before-heading">What clubs already did here</h2>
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
            <h2 id="impact-heading">What it did</h2>
            <p>{project.impactReport}</p>
          </section>
        )}

        <section className="ps-section" id="teams" aria-labelledby="teams-heading">
          <h2 id="teams-heading">Clubs on this project</h2>
          {project.amountRaised > 0 && (
            <>
              <p className="ps-raised"><strong>{formatUsd(project.amountRaised)}</strong> raised{project.goal > 0 && ` of ${formatUsd(project.goal)}`}</p>
              {project.goal > 0 && (
                <div className="ps-bar" role="progressbar" aria-label="Money raised" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>
              )}
            </>
          )}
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

        {project.photos.length > 1 && (
          <section className="ps-section" aria-labelledby="photos-heading">
            <h2 id="photos-heading">Photos</h2>
            <ProjectGallery photos={project.photos} title={project.name} />
          </section>
        )}

        {project.activities.length > 0 && (
          <section className="ps-section" aria-labelledby="volunteer-heading">
            <h2 id="volunteer-heading">Other ways to help</h2>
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
          <h2 id="contact-heading">Questions?</h2>
          <p>Email <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(project.name)}`}>{CONTACT_EMAIL}</a>.</p>
        </section>
      </div>
    </main>
  );
}
