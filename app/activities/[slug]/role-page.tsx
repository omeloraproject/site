import { Breadcrumbs, PageTitle } from "@omelora/sunrise";
import Link from "next/link";
import { BRIDGE_URL, type Activity } from "@/lib/activities";
import { OPPORTUNITIES, type Opportunity } from "@/lib/opportunities";
import { JoinButton } from "../join-button";
import "../activities.css";
import "../opportunities.css";

/** One ongoing role, with everything someone needs to decide before they make an account. */
export function RolePage({ role, activity, openIds }: { role: Opportunity; activity: Activity; openIds: string[] }) {
  const open = activity.status === "open", others = OPPORTUNITIES.filter((o) => o.id !== role.id && openIds.includes(o.id)).sort((a, b) => Number(b.category === role.category) - Number(a.category === role.category)).slice(0, 3);
  const join = open ? <JoinButton slug={role.slug} href={`${BRIDGE_URL}/start/${role.slug}`} className="opp-join" /> : null;
  const facts: [string, string][] = [
    ["Time", role.time], ["Format", "Remote"], ["Who can join", role.eligibility], ["Skills", role.skills],
    ...(role.training ? [["Training", role.training] as [string, string]] : []), ["Focus", role.focus], ["Availability", open ? "Open all year" : "Not accepting new volunteers right now"],
  ];
  return <>
    <Breadcrumbs items={[{ label: "Activities", href: "/activities" }, { label: role.title }]} />
    <main className="act opp">
      <div className="act-wrap opp-grid">
        <header className="opp-head">
          <p className="opp-org">{role.category} with {role.organization.name}</p>
          <PageTitle>{role.title}</PageTitle>
          <p className="opp-lead">{role.description}</p>
        </header>

        <aside className="opp-side" aria-label="At a glance">
          <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          {role.external ? <p className="opp-note"><strong>Before you join.</strong> {role.external}</p> : null}
          {join}
          <p className="opp-small">{open ? "You'll sign in to Bridge, our volunteer site, or create a free account in about two minutes." : <>You can still <Link href="/activities">see what&apos;s open</Link>.</>}</p>
        </aside>

        <article className="opp-body">
          <section><h2>How your work helps</h2><p>{role.helps}</p></section>
          <section><h2>What you&apos;ll do</h2><ol>{role.does.map((d, i) => <li key={d}><span aria-hidden>{i + 1}</span>{d}</li>)}</ol></section>
          <section><h2>What you&apos;ll submit</h2><p>{role.submits}</p><p className="opp-example"><strong>For example: </strong>{role.example}</p></section>
          <section><h2>Who can participate</h2><p>{role.eligibility}. {role.beginner ? "It's a good first activity, and you don't need any experience." : `You'll need ${role.skills[0].toLowerCase()}${role.skills.slice(1)}.`} You can take part from anywhere with an internet connection.</p></section>
          <section><h2>How service hours work</h2><p>{role.hours}</p></section>
          <section><h2>Frequently asked questions</h2><div className="opp-faq">{role.questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
          <section><h2>About {role.organization.name}</h2><p>{role.organization.relation} <a href={role.organization.href} target="_blank" rel="noopener noreferrer">Visit {role.organization.name}</a></p></section>
          {open ? <div className="opp-end">{join}</div> : null}
        </article>

        {others.length ? <nav className="opp-more" aria-labelledby="opp-more"><h2 id="opp-more">You might also like</h2><ul>{others.map((o) => <li key={o.id}><Link href={`/activities/${o.slug}`}>{o.title}</Link><span>{o.organization.name}, {o.time.toLowerCase()}</span></li>)}</ul></nav> : null}
      </div>
    </main>
  </>;
}
