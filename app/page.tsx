import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { buttonClasses, Lead } from "@omelora/sunrise";
import { CountryBadge } from "@/components/country-badge";
import { HowItWorks } from "@/components/how-it-works";
import { ImpactStrip } from "@/components/impact-strip";
import { PartnerLogos } from "@/components/partner-logos";
import { ProjectCard, type CardTeam } from "@/components/project-card";
import { VolunteerKinds } from "@/components/volunteer-kinds";
import { getActivities } from "@/lib/activities";
import { readableLocation } from "@/lib/orgs";
import { getPublicProjects, type ProjectSummary } from "@/lib/projects";
import { SPONSOR } from "@/lib/sponsor";
import { getPublicParticipations } from "@/lib/teams";
import { openActivities } from "@/lib/volunteering";
import "./project-home.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const projectsData = unstable_cache(getPublicProjects, ["home-public-projects-v9"], { revalidate: 300 });
const teamsData = unstable_cache(getPublicParticipations, ["home-public-participations-v5"], { revalidate: 300 });

/** Photos around the headline. Labels use the vivid colors from Sunrise. */
const PLACES = [
  { country: "Nigeria", image: "/imgs/nigeria.jpg", color: "var(--sr-vivid-blue)", tilt: -4 },
  { country: "New York", image: "/imgs/fundraiser.png", color: "var(--sr-vivid-orange)", tilt: 3 },
  { country: "Uganda", image: "/imgs/uganda.jpg", color: "var(--sr-vivid-pink)", tilt: 4 },
  { country: "Houston", image: "/imgs/how-equip.jpg", color: "var(--sr-vivid-green)", tilt: -3 },
];

const Places = ({ side, places }: { side: "left" | "right"; places: typeof PLACES }) => (
  <div className={`oh-places oh-places-${side}`}>{places.map((p) => <div key={p.country} className="oh-place"><CountryBadge {...p} /></div>)}</div>
);

async function Projects() {
  const [projects, entries] = await Promise.all([projectsData().catch(() => null), teamsData().catch(() => [])]);
  // Current projects, with the ones clubs can join today first, then what's already been delivered.
  const current = (projects ?? []).filter((p) => p.status === "Active").sort((a, b) => Number(b.signUpOpen) - Number(a.signUpOpen)).slice(0, 6);
  const finished = (projects ?? []).filter((p) => p.status === "Completed").slice(0, 6);
  if (!current.length && !finished.length) return <p>{projects ? "New projects open soon." : "We can't load projects right now. Please try again soon."}</p>;
  const teamsOn = (id: string) => [...new Map<string, CardTeam>(entries.filter((e) => e.projectId === id).map((e) => [e.team.id, e.team])).values()];
  const list = (items: ProjectSummary[]) => <ul className="oh-projects">{items.map((p) => <ProjectCard key={p.id} project={p} teams={teamsOn(p.id)} />)}</ul>;
  return (
    <>
      {current.length ? <><h3 className="oh-group">Happening now</h3>{list(current)}</> : null}
      {finished.length ? <><h3 className="oh-group">Already done</h3>{list(finished)}</> : null}
    </>
  );
}

export default async function Home() {
  const [projects, activities] = await Promise.all([projectsData().catch(() => []), getActivities().catch(() => null)]);
  const places = [...new Set(projects.filter((p) => p.status === "Active" || p.status === "Completed").flatMap((p) => readableLocation(p.centerLocation) ?? []))];
  return (
    <main className="oh">
      <section className="oh-hero">
        <Places side="left" places={PLACES.slice(0, 2)} />
        <div className="oh-copy">
          <h1 className="sr-display">We break barriers <em>in education</em></h1>
          <Lead>Everyone should be able to learn. We bring young people together to make that happen: clubs raise money, volunteers give their time, and learning centers get what their students need.</Lead>
          <div className="oh-actions">
            <Link className="oh-scenic is-sun" href="/clubs">Fundraise with your club</Link>
            <Link className={buttonClasses({ variant: "outline" })} href="/volunteer">Volunteer</Link>
            <Link className={buttonClasses({ variant: "outline" })} href="/projects">See our projects</Link>
            <Link className="oh-scenic is-snow" href="/holiday-service-challenge-2026">Holiday Service Challenge 2026</Link>
          </div>
        </div>
        <Places side="right" places={PLACES.slice(2)} />
        <PartnerLogos />
      </section>

      <HowItWorks places={places} />

      <section className="oh-impact" aria-label="Impact">
        <ImpactStrip />
      </section>

      <p className="oh-nonprofit">Omelora is run by students. {SPONSOR.name} ({SPONSOR.knownAs}), a 501(c)(3) nonprofit, is legally responsible for our money. EIN {SPONSOR.ein}. <Link href="/fiscal-sponsorship">How our money works</Link></p>

      <section className="oh-vol" aria-labelledby="volunteer-heading">
        <figure>
          <div className="oh-vol-img"><Image src="/imgs/how-equip.jpg" alt="Volunteers setting out food on a table at a drive" fill sizes="(max-width: 820px) 100vw, 420px" /></div>
          <figcaption>Volunteers at a drive in Houston</figcaption>
        </figure>
        <div>
          <h2 id="volunteer-heading">Give your time. Expand access to education.</h2>
          <p>You don&apos;t need a club, and you don&apos;t need money. Choose something you&apos;d like to do, often from home, and we&apos;ll help you get started.</p>
          <VolunteerKinds open={activities && openActivities(activities)} short />
          <div className="oh-vol-actions">
            <Link className={buttonClasses()} href="/activities">See what&apos;s open</Link>
            <Link className={buttonClasses({ variant: "outline" })} href="/volunteer">How volunteering works</Link>
          </div>
        </div>
      </section>

      <section className="oh-gallery" id="projects" aria-labelledby="projects-heading">
        <header className="oh-heading"><h2 id="projects-heading">Projects</h2><Link href="/projects">View all projects</Link></header>
        <Suspense fallback={<p role="status">Loading projects…</p>}><Projects /></Suspense>
      </section>
    </main>
  );
}
