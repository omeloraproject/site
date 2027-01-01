"use client";

import { Select, Checkbox, SearchInput, FilterToolbar, EmptyState, Button, buttonClasses, typography } from "@omelora/sunrise";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Org } from "@omelora/sunrise/org-link";
import { OrgLink } from "@/components/org-link";
import { iconColor } from "@omelora/sunrise/org-link";

export type BoardListing = {
  id: string;
  href: string;
  /** Holds a fixed number of people, and has them all. */
  full: boolean;
  /** One of our ongoing roles. Everything else is described by its own fields. */
  role: { organization: string; time: string; eligibility: string; training: boolean; featured: boolean } | null;
  beginner: boolean;
  flexible: boolean;
  /** About how long it takes, when that is known. */
  minutes: number | null;
  anyLanguage: boolean;
  title: string;
  host: string;
  partners: string | null;
  partnerOrgs: Org[];
  source: "Project" | "Partnership" | "Internal" | null;
  /** Another organization chooses and trains the volunteers. */
  outside: boolean;
  category: string | null;
  format: "From home" | "In person" | null;
  location: string | null;
  hours: number;
  variableHours: boolean;
  deadline: string | null;
  languages: string[];
  needsApplication: boolean;
  description: string | null;
  supports: { name: string; href: string }[];
  keywords: string;
  signUps: number;
  avatars: { id: string; initials: string }[];
};

type Format = "From home" | "In person";

function Row({ l }: { l: BoardListing }) {
  const byPartner = l.source === "Partnership" && l.partnerOrgs.length > 0;
  const orgs = l.partnerOrgs.map((org, i) => <span key={org.id}>{i > 0 && ", "}<OrgLink org={org} /></span>);
  const meta = [
    l.format === "In person" && l.location ? `In person, ${l.location}` : l.format,
    l.category,
    l.languages.length ? `Needs ${l.languages.join(" or ")}` : null,
    l.variableHours ? "Variable hours" : l.hours > 0 ? `${l.hours} ${l.hours === 1 ? "hour" : "hours"}` : null,
    l.deadline ? `Due ${l.deadline}` : "Ongoing",
    l.needsApplication ? "Application needed" : null,
    l.full ? "Full" : null,
  ].filter(Boolean) as string[];
  if (l.role) return (
    <li className="act-row opp-row">
      <div className="act-row-main">
        <h3 className={typography.cardTitle}>{l.title}</h3>
        <p className="opp-org">{l.role.organization}</p>
        <p className="opp-text">{l.description}</p>
        <p className="act-meta">{[l.role.time, "Remote", l.role.eligibility, l.role.training ? "Training required" : null, l.beginner ? "Beginner friendly" : null, "Ongoing"].filter(Boolean).map((m) => <span key={m}>{m}</span>)}</p>
      </div>
      <div className="act-row-side"><Link href={l.href} className={buttonClasses({ variant: "outline", size: "sm" })} aria-label={`View ${l.title}`}>View <span aria-hidden>→</span></Link></div>
    </li>
  );
  return (
    <li className="act-row">
      <div className="act-row-main">
        <h3 className={typography.cardTitle}>{l.title}</h3>
        <p className="act-meta">
          <span>{byPartner ? <>Run by {orgs}</> : orgs.length ? <>Run by Omelora for {orgs}</> : "Run by Omelora"}</span>
          {meta.map((m) => <span key={m}>{m}</span>)}
        </p>
        {l.supports.length > 0 && (
          <p className="act-supports">
            Supports{" "}
            {l.supports.map((p, i) => (
              <span key={p.href}>
                {i > 0 && ", "}
                <Link href={p.href}>{p.name}</Link>
              </span>
            ))}
          </p>
        )}
      </div>
      <div className="act-row-side">
        {l.signUps > 0 ? (
          <p className="act-people">
            {l.avatars.length > 0 && (
              <span className="act-avatars" aria-hidden>
                {l.avatars.map((a) => (
                  <span key={a.id} style={{ background: iconColor(a.id) }}>{a.initials}</span>
                ))}
                {l.signUps > l.avatars.length && <span className="is-more">…</span>}
              </span>
            )}
            {l.signUps} signed up
          </p>
        ) : null}
        <Link href={l.href} className={buttonClasses({ variant: "outline", size: "sm" })} aria-label={`View ${l.title}`}>
          View <span aria-hidden>→</span>
        </Link>
      </div>
    </li>
  );
}

/** In the order they should appear. */
const FEATURED = ["Live Chat Tutor", "Children's Story Author", "Offline Learning Content Developer"];
const TIMES = [["30", "Under an hour", (m: number) => m < 60], ["60", "1 to 2 hours", (m: number) => m >= 60 && m <= 120], ["120", "More than 2 hours", (m: number) => m > 120]] as const;
const NONE = { format: "", time: "", category: "", schedule: "", language: "", eligibility: "", source: "" };

export function ActivitiesBoard({ listings }: { listings: BoardListing[] }) {
  const [query, setQuery] = useState("");
  const [pick, setPick] = useState(NONE);
  const [beginner, setBeginner] = useState(false);
  const [full, setFull] = useState(false);
  const set = (key: keyof typeof NONE) => (e: React.ChangeEvent<HTMLSelectElement>) => setPick((p) => ({ ...p, [key]: e.target.value }));

  const categories = [...new Set(listings.flatMap((l) => l.category ? [l.category] : []))].sort();
  const languages = [...new Set(listings.flatMap((l) => l.languages))].sort();
  const anyFull = listings.some((l) => l.full), anyInPerson = listings.some((l) => l.format === "In person");

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean), time = TIMES.find(([v]) => v === pick.time)?.[2];
    return listings.filter((l) => {
      if (l.full && !full) return false;
      if (beginner && !l.beginner) return false;
      if (pick.format && l.format !== (pick.format as Format)) return false;
      if (pick.category && l.category !== pick.category) return false;
      if (pick.source && (l.outside ? "partner" : "omelora") !== pick.source) return false;
      if (pick.schedule && (l.deadline ? "due" : l.flexible ? "flexible" : "recurring") !== pick.schedule) return false;
      // Work at your own pace fits any amount of time.
      if (time && !(l.minutes === null ? l.flexible : time(l.minutes))) return false;
      if (pick.language === "english" ? l.languages.length || l.anyLanguage : pick.language === "other" ? !l.languages.length && !l.anyLanguage : pick.language && !l.languages.includes(pick.language) && !l.anyLanguage) return false;
      // Everyone at least 13 can join, except where a listing asks for more.
      if (pick.eligibility === "middle" && (/grade 9|18/.test(l.role?.eligibility ?? "") || l.needsApplication)) return false;
      if (pick.eligibility === "no-application" && (l.needsApplication || l.role?.training)) return false;
      const text = `${l.title} ${l.host} ${l.partners ?? ""} ${l.description ?? ""} ${l.supports.map((p) => p.name).join(" ")} ${l.keywords}`.toLowerCase();
      return words.every((w) => text.includes(w));
    }).sort((a, b) => Number(!!b.role) - Number(!!a.role));
  }, [listings, query, pick, beginner, full]);

  const more = [pick.schedule, pick.language, pick.eligibility, pick.source, full].filter(Boolean).length;
  const filtered = !!(query.trim() || beginner || full || Object.values(pick).some(Boolean));
  const reset = () => { setQuery(""); setPick(NONE); setBeginner(false); setFull(false); };
  const featured = filtered ? [] : shown.filter((l) => l.role?.featured).sort((a, b) => FEATURED.indexOf(a.title) - FEATURED.indexOf(b.title));
  const rest = shown.filter((l) => !featured.includes(l));

  return (
    <section aria-labelledby="act-open-title">
      <h2 id="act-open-title" className="act-sr">Opportunities</h2>
      {featured.length ? <ul className="opp-featured" aria-label="Featured opportunities">{featured.map((l) => (
        <li key={l.id}>
          <p className="opp-org">{l.role!.organization}</p>
          <h3>{l.title}</h3>
          <p className="opp-text">{l.description}</p>
          <p className="act-meta">{[l.role!.time, "Remote", l.role!.eligibility, l.role!.training ? "Training required" : "Beginner friendly", "Ongoing"].map((m) => <span key={m}>{m}</span>)}</p>
          <Link href={l.href} className={buttonClasses({ size: "sm" })} aria-label={`View ${l.title}`}>View opportunity</Link>
        </li>
      ))}</ul> : null}
      <FilterToolbar count={<span aria-live="polite">{shown.length} {shown.length === 1 ? "opportunity" : "opportunities"}</span>}>
        <SearchInput id="act-search" aria-label="Search opportunities" variant="rounded" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search opportunities" autoComplete="off" />
        <div className="act-refinements">
          <Select aria-label="Time" value={pick.time} onChange={set("time")}><option value="">Any length</option>{TIMES.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</Select>
          <Select aria-label="Category" value={pick.category} onChange={set("category")}><option value="">All categories</option>{categories.map((v) => <option key={v} value={v}>{v}</option>)}</Select>
          <Checkbox checked={beginner} onChange={(e) => setBeginner(e.target.checked)}>Beginner friendly</Checkbox>
        </div>
        <details className="opp-filters">
          <summary>More filters{more ? ` (${more})` : ""}</summary>
          <div className="act-refinements">
            <Select aria-label="Location" value={pick.format} onChange={set("format")}><option value="">{anyInPerson ? "Remote or in person" : "Any location"}</option><option value="From home">Remote</option><option value="In person">In person</option></Select>
            <Select aria-label="Schedule" value={pick.schedule} onChange={set("schedule")}><option value="">Any schedule</option><option value="flexible">Flexible and ongoing</option><option value="recurring">Regular commitment</option><option value="due">Has a due date</option></Select>
            <Select aria-label="Language" value={pick.language} onChange={set("language")}><option value="">Any language</option><option value="english">English only</option><option value="other">Uses another language</option>{languages.map((v) => <option key={v} value={v}>{v}</option>)}</Select>
            <Select aria-label="Eligibility" value={pick.eligibility} onChange={set("eligibility")}><option value="">Any eligibility</option><option value="middle">Open to middle school students (13 and up)</option><option value="no-application">No outside application</option></Select>
            <Select aria-label="Who runs it" value={pick.source} onChange={set("source")}><option value="">Run by anyone</option><option value="omelora">Run by Omelora</option><option value="partner">Run by other organizations</option></Select>
            {anyFull ? <Checkbox checked={full} onChange={(e) => setFull(e.target.checked)}>Include full activities</Checkbox> : null}
          </div>
        </details>
      </FilterToolbar>

      {rest.length > 0 ? (
        <ul className="act-list">{rest.map((l) => <Row key={l.id} l={l} />)}</ul>
      ) : featured.length ? null : (
        <EmptyState
          description={listings.length === 0 ? "New opportunities are coming soon." : "No opportunities match your search and filters."}
          action={filtered && <Button variant="outline" onClick={reset}>Clear search and filters</Button>}
        />
      )}
      {filtered && shown.length ? <Button className="opp-clear" variant="ghost" size="sm" onClick={reset}>Clear search and filters</Button> : null}
    </section>
  );
}
