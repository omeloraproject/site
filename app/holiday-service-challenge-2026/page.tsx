import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { getPublicProjectsByIds } from "@/lib/projects";
import { getCampaignTeams, getTeamRef } from "@/lib/teams";
import { teamOrg } from "@/lib/orgs";
import { OrgLink } from "@/components/org-link";
import { HOLIDAY_CHALLENGE_2026 as C } from "@/lib/campaigns/holiday-service-challenge-2026";
import { RegisterForm } from "./register-form";
import { TableOfContents, type TocLink } from "@omelora/sunrise/table-of-contents";
import "@/components/guide/guide.css";

export const metadata: Metadata = {
  alternates: { canonical: "/holiday-service-challenge-2026" },
  title: "Holiday Service Challenge 2026 | Omelora",
  description: "Student clubs are raising $8,000 for three projects in Nigeria and Uganda, November 15 to December 18, 2026.",
};

export const revalidate = 300;

const getProjects = unstable_cache(
  () => getPublicProjectsByIds(C.projects.flatMap((p) => (p.projectId ? [p.projectId] : []))).catch(() => []),
  ["holiday-2026-projects-v3"],
  { revalidate: 300 },
);

// Teams with this campaign in their Campaigns field, Approved or Pending Approval.
const getRoster = unstable_cache(() => getCampaignTeams(C.airtableCampaign).catch(() => []), ["holiday-2026-roster-v5"], { revalidate: 300, tags: [C.rosterTag] });

const getPartnerTeam = unstable_cache(() => getTeamRef(C.partnerTeam.id).catch(() => null), ["holiday-2026-partner-team-v1"], { revalidate: 300 });

const SECTIONS: TocLink[] = [
  { id: "overview", label: "Overview" },
  { id: "register", label: "Register your club" },
  { id: "teams", label: "Participating teams" },
  { id: "projects", label: "Projects" },
  { id: "budget", label: "Budget" },
  { id: "contact", label: "Contact" },
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const range = (min: number, max: number) => (min === max ? usd.format(min) : `${usd.format(min)}–${usd.format(max)}`);

export default async function HolidayServiceChallenge() {
  const [records, roster, partnerTeam] = await Promise.all([getProjects(), getRoster(), getPartnerTeam()]);
  const byId = new Map(records.map((r) => [r.id, r]));
  const totalMin = C.budget.reduce((s, b) => s + b.min, 0);
  const totalMax = C.budget.reduce((s, b) => s + b.max, 0);
  const pct = Math.min(100, Math.round((C.raised / C.goal) * 100));
  const mail = `mailto:${C.contactEmail}?subject=${encodeURIComponent(C.name)}`;

  return (
    <main className="hsg">
      <TableOfContents className="hsg-outline" links={SECTIONS} variant="sidebar" offset={140} />

      <div className="hsg-panel">
        <article className="hsg-main">
          <header className="hsg-section" id="overview">
            <h1>Holiday Service Challenge 2026</h1>
            <p className="hsg-dates">{C.datesLabel}</p>
            <TableOfContents links={SECTIONS} variant="mobile" offset={140} />
            <p className="hsg-lead">
              Omelora and{" "}
              <OrgLink org={partnerTeam ? teamOrg(partnerTeam) : { id: C.partnerTeam.id, name: C.partnerTeam.label }} />{" "}
              are challenging student clubs to raise {usd.format(C.goal)} for
              three projects in Nigeria and Uganda.
            </p>
            <figure className="hsg-gallery">
              <div className="hsg-gallery-photos">
                <div className="hsg-gallery-photo"><Image src="/imgs/unicef-fundraiser-1.png" alt="Three Columbia UNICEF members at their fall fundraiser table" fill sizes="(max-width: 700px) 50vw, 340px" style={{ objectPosition: "50% 60%" }} /></div>
                <div className="hsg-gallery-photo"><Image src="/imgs/unicef-fundraiser-2.png" alt="Four Columbia UNICEF members at their Valentine’s Day fundraiser table" fill sizes="(max-width: 700px) 50vw, 340px" style={{ objectPosition: "50% 55%" }} /></div>
              </div>
              <figcaption>Columbia UNICEF members at their fall fundraiser (left) and Valentine’s Day fundraiser (right).</figcaption>
            </figure>
            <div className="hsg-progress">
              <p><strong>{usd.format(C.raised)}</strong> raised of {usd.format(C.goal)}</p>
              <div
                className="hsg-bar"
                role="progressbar"
                aria-label="Money raised"
                aria-valuemin={0}
                aria-valuemax={C.goal}
                aria-valuenow={C.raised}
                aria-valuetext={`${usd.format(C.raised)} raised of ${usd.format(C.goal)}`}
              >
                <span style={{ width: `${pct}%` }} />
              </div>
            </div>
          </header>

          <section className="hsg-section" id="register" aria-labelledby="register-heading">
            <div className="hsg-stepcard">
            <h2 id="register-heading">How to join the challenge</h2>
            <ol className="hsg-steps">
              <li>
                <h3>Register your club</h3>
                <p>
                  Key Clubs, Circle K clubs, and other student-led service groups can join. Fill in the form, then{" "}
                  <a href={C.meetingUrl} target="_blank" rel="noopener noreferrer">book a short meeting with us</a> by {C.meetingDeadlineLabel},
                  with your club name as the meeting title.
                </p>
                <RegisterForm givebutterUrl={C.givebutterUrl} meetingUrl={C.meetingUrl} />
              </li>
              <li>
                <h3>Create your fundraiser</h3>
                <p>
                  On the {C.givebutterUrl ? <a href={C.givebutterUrl} target="_blank" rel="noopener noreferrer">challenge’s Givebutter page</a> : "challenge’s Givebutter page"},
                  choose Fundraise and use your club name.
                </p>
              </li>
              <li>
                <h3>Rally your community</h3>
                <p>Host a bake sale, restaurant night, walkathon, or online fundraiser. Share your page and submit offline proceeds by {C.offlineDeadlineLabel}.</p>
              </li>
              <li>
                <h3>Follow the deliveries</h3>
                <p>After the challenge, we’ll share what reached each learning center.</p>
              </li>
            </ol>
            <p className="hsg-note">
              Questions? Contact {C.organizer.name} at {C.organizer.handle} or{" "}
              <a href={`mailto:${C.organizer.email}?subject=${encodeURIComponent(C.name)}`}>{C.organizer.email}</a>.
            </p>
            </div>
          </section>

          <section className="hsg-section" id="teams" aria-labelledby="teams-heading">
            <h2 id="teams-heading">Participating teams</h2>
            {roster.length > 0 ? (
              <ul className="hsg-roster">
                {roster.map((t) => <li key={t.id}><OrgLink org={teamOrg(t)} /></li>)}
              </ul>
            ) : (
              <p className="hsg-muted">No clubs yet. <a href="#register">Register yours</a> to be the first.</p>
            )}
          </section>

          <section className="hsg-section" id="projects" aria-labelledby="projects-heading">
            <h2 id="projects-heading">What we’re funding</h2>
            <ul className="hsg-cards">
              {C.projects.map((p) => {
                const rec = p.projectId ? byId.get(p.projectId) : undefined;
                const href = rec ? `/projects/${rec.slug}` : null;
                const photo = (
                  <span className="hsg-photo">
                    {rec?.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={rec.imageUrl} alt="" loading="lazy" decoding="async" />
                    )}
                  </span>
                );
                return (
                  <li key={p.title} className="hsg-card">
                    {href ? <Link href={href} tabIndex={-1} aria-hidden="true">{photo}</Link> : photo}
                    <h3>{href ? <Link href={href}>{p.title}</Link> : p.title}</h3>
                    <p>{p.text}</p>
                    {rec?.center && <div className="hsg-card-partner"><OrgLink org={rec.center} /></div>}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="hsg-section" id="budget" aria-labelledby="budget-heading">
            <h2 id="budget-heading">Where the money goes</h2>
            <table className="hsg-table">
              <caption className="sr-only">Preliminary campaign budget</caption>
              <thead>
                <tr><th scope="col">Planned use</th><th scope="col">Estimated amount</th></tr>
              </thead>
              <tbody>
                {C.budget.map((b) => (
                  <tr key={b.use}><td>{b.use}</td><td>{range(b.min, b.max)}</td></tr>
                ))}
              </tbody>
              <tfoot>
                <tr><th scope="row">Initial planned expenses</th><td>{range(totalMin, totalMax)}</td></tr>
              </tfoot>
            </table>
          </section>

          <section className="hsg-section" id="contact" aria-labelledby="contact-heading">
            <h2 id="contact-heading">Contact</h2>
            <p>Questions? Email <a href={mail}>{C.contactEmail}</a>.</p>
          </section>
        </article>
      </div>
    </main>
  );
}
