import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { unstable_cache } from "next/cache";
import { getPublicProjects } from "@/lib/projects";
import { getPublicParticipations } from "@/lib/teams";
import { CountryBadge } from "@/components/country-badge";
import { HowItWorks } from "@/components/how-it-works";
import { ProjectCard } from "@/components/project-card";
import "./project-home.css";
import type { Metadata } from "next";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const projectsData = unstable_cache(getPublicProjects, ["home-public-projects-v4"], { revalidate: 300 });
/** The Teams leaderboard is hidden for now. Set to true to show it again. */
const SHOW_TEAMS = false;

const teamsData = unstable_cache(getPublicParticipations, ["home-public-participations-v4"], { revalidate: 300 });
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 });

/** Impact strip figures, shown under How it works. */
const IMPACT = [
  { value: "3,221", label: "Volunteers since 2024" },
  { value: "65", label: "Countries" },
  { value: "473", label: "Learners reached" },
];

/** Hero circles. Colors come from the Climate Cardinals report palette. */
const PLACES = [
  { country: "Nigeria", image: "/imgs/nigeria.jpg", color: "#3953f6", tilt: -4 },
  { country: "New York", image: "/imgs/fundraiser.png", color: "#f1a93b", tilt: 3 },
  { country: "Uganda", image: "/imgs/uganda.jpg", color: "#ec5b9f", tilt: 4 },
  { country: "Houston", image: "/imgs/how-equip.jpg", color: "#1fa25a", tilt: -3 },
];

/** Partner logos, loaded from each partner's own site and shown in black. Entries without src show the name as text. */
const LOGOS: { name: string; src?: string }[] = [
  { name: "UNICEF USA", src: "https://www.unicefusa.org/themes/_custom/sd/logo-print.svg" },
  { name: "Labdoo.org" },
  { name: "International Book Project", src: "https://intlbookproject.org/wp-content/uploads/2013/12/logo1-e1558107709531.png" },
  { name: "Fort Bend County Libraries", src: "https://www.fortbendlibraries.gov/themes/custom/website_theme/logo.svg" },
  { name: "Hack Foundation" },
  { name: "Kiwanis International", src: "/imgs/kiwanis.png" },
];


async function ProjectHub() {
  const [projects, entries] = await Promise.all([
    projectsData().catch(() => null),
    teamsData().catch(() => null),
  ]);
  const byProject = new Map(projects?.map(p => [p.id, p]));
  const clubs = new Map<string, { id: string; name: string; slug: string; logoUrl: string | null; raised: number; projects: Set<string> }>();
  for (const entry of entries ?? []) {
    if (!byProject.has(entry.projectId)) continue;
    const club = clubs.get(entry.team.id) ?? { id: entry.team.id, name: entry.team.name, slug: entry.team.slug, logoUrl: entry.team.logoUrl, raised: 0, projects: new Set<string>() };
    club.raised += entry.raised;
    club.projects.add(entry.projectId);
    clubs.set(entry.team.id, club);
  }
  const active = projects?.filter(p => p.status === "Active") ?? null;
  // Featured row: up to three Active projects, one per learning center, so each spot has its own story and photo.
  const seenCenters = new Set<string>();
  const featured = (active ?? []).filter(p => {
    const center = p.centerName ?? p.id;
    if (seenCenters.has(center)) return false;
    seenCenters.add(center);
    return true;
  }).slice(0, 3);
  // Leaderboard: every Approved Team. Raised is the larger of verified gifts and the
  // total reported on the Team record, so reported money stops counting once the same
  // proceeds show up in the donation feed.
  const board = new Map<string, { name: string; slug: string; logoUrl: string | null; verified: number; reported: number; projects: Set<string> }>();
  for (const entry of entries ?? []) {
    const team = board.get(entry.team.id) ?? { name: entry.team.name, slug: entry.team.slug, logoUrl: entry.team.logoUrl, verified: 0, reported: entry.team.reportedRaised, projects: new Set<string>() };
    team.verified += entry.raised;
    if (byProject.has(entry.projectId)) team.projects.add(entry.projectId);
    board.set(entry.team.id, team);
  }
  const ranked = [...board.values()].map(t => ({ ...t, raised: Math.max(t.verified, t.reported) })).sort((a, b) => b.raised - a.raised || a.name.localeCompare(b.name));
  return <>
    <section className="oh-block oh-gallery" id="projects">
      <header className="oh-heading"><h2>Projects</h2><Link href="/projects">View all projects →</Link></header>
      {featured.length ? <ul className="oh-projects">{featured.map(p => <ProjectCard key={p.id} project={p} teams={[...clubs.values()].filter(c => c.projects.has(p.id))} />)}</ul> : <p>{active ? "New projects open soon." : "We can't load projects right now. Please try again soon."}</p>}
    </section>
    {SHOW_TEAMS && <section className="oh-teams" id="clubs" aria-labelledby="teams-heading">
      <h2 className="oh-teams-title" id="teams-heading">Teams</h2>
      <div className="oh-teams-grid">
        <div className="oh-board">
          {ranked.length ? <ol>{ranked.map(t => <li key={t.slug}>
            <Link href={`/teams/${t.slug}`} className="oh-team-logo" tabIndex={-1} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {t.logoUrl ? <img src={t.logoUrl} alt="" /> : <span>{t.name.split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase()}</span>}
            </Link>
            <div className="oh-team">
              <Link href={`/teams/${t.slug}`}>{t.name}</Link>
              {t.projects.size > 0 && <small>{[...t.projects].map(id => <Link key={id} href={`/projects/${byProject.get(id)!.slug}`}>{byProject.get(id)!.name}</Link>)}</small>}
            </div>
            <strong>{money.format(t.raised)} <span>raised</span></strong>
          </li>)}</ol> : <p className="oh-empty">{!entries || !projects ? "We can't load the leaderboard right now." : "Approved teams will show up here."}</p>}
        </div>
        <figure className="oh-teams-photos">
          <div>
            <div className="oh-teams-photo"><Image src="/imgs/unicef-fundraiser-1.png" alt="Three Columbia UNICEF members at their fall fundraiser table" fill sizes="(max-width: 760px) 50vw, 220px" style={{ objectPosition: "50% 60%" }} /></div>
            <div className="oh-teams-photo"><Image src="/imgs/unicef-fundraiser-2.png" alt="Four Columbia UNICEF members at their Valentine&apos;s Day fundraiser table" fill sizes="(max-width: 760px) 50vw, 220px" style={{ objectPosition: "50% 55%" }} /></div>
          </div>
          <figcaption>Columbia UNICEF fundraisers</figcaption>
        </figure>
      </div>
      <div className="oh-join">
        <p>Choose a project and rally your club to help fund it.</p>
        <Link href="/projects">Sign up your club →</Link>
      </div>
    </section>}
  </>;
}

export default function Home() {
  return <main className="oh">
    <section className="oh-hero">
      <div className="oh-places oh-places-left">{PLACES.slice(0, 2).map(p => <div key={p.country} className="oh-place">
        <CountryBadge country={p.country} image={p.image} color={p.color} tilt={p.tilt} />
      </div>)}</div>
      <div className="oh-copy">
        <h1>We break barriers <em>in education</em></h1>
        <p>We find what keeps students at a learning center from learning. Then we build a fix, rally advocacy clubs to fund it, and bring it to the center.</p>
        <div className="oh-actions"><a className="is-projects" href="#projects">Projects</a><Link className="is-teams" href="/teams">Teams</Link><Link className="is-holiday" href="/holiday-service-challenge-2026">Holiday Service Challenge 2026</Link></div>
      </div>
      <div className="oh-places oh-places-right">{PLACES.slice(2).map(p => <div key={p.country} className="oh-place">
        <CountryBadge country={p.country} image={p.image} color={p.color} tilt={p.tilt} />
      </div>)}</div>
      <ul className="oh-logos" aria-label="Partners">{LOGOS.map(l => <li key={l.name}>
        {l.src ? <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={l.src} alt={l.name} loading="lazy" decoding="async" />
        </> : <span>{l.name}</span>}
      </li>)}</ul>
    </section>

    <HowItWorks />

    <section className="oh-impact" aria-label="Impact">
      <dl>{IMPACT.map(m => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>
    </section>

    <Suspense fallback={<section className="oh-block oh-gallery" id="projects"><header className="oh-heading"><h2>Projects</h2></header><p role="status">Loading projects and club totals…</p></section>}><ProjectHub /></Suspense>

  </main>;
}
