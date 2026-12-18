"use client";

import { Select } from "@omelora/sunrise";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LuCheck, LuSearch } from "react-icons/lu";
import type { Org } from "@omelora/sunrise/org-link";
import { OrgLink } from "@/components/org-link";
import { avatarColor } from "@/lib/avatar";

export type BoardListing = {
  id: string;
  href: string;
  title: string;
  host: string;
  partners: string | null;
  partnerOrgs: Org[];
  source: "Project" | "Partnership" | "Internal" | null;
  category: string | null;
  track: string | null;
  format: "From home" | "In person" | null;
  location: string | null;
  hours: number;
  variableHours: boolean;
  deadline: string | null;
  description: string | null;
  supports: { name: string; href: string }[];
  keywords: string;
  signUps: number;
  avatars: { id: string; initials: string }[];
};

const SOURCES = [
  { label: "All", value: "" },
  { label: "Projects", value: "Project" },
  { label: "Partnerships", value: "Partnership" },
  { label: "Community", value: "Internal" },
] as const;

type Format = "From home" | "In person";

function Filter({ label, pressed, onClick }: { label: string; pressed: boolean; onClick: () => void }) {
  return (
    <button type="button" className="act-filter" aria-pressed={pressed} onClick={onClick}>
      {pressed && <LuCheck aria-hidden />}
      {label}
    </button>
  );
}

function Row({ l }: { l: BoardListing }) {
  const meta = [
    l.format === "In person" && l.location ? `In person, ${l.location}` : l.format,
    l.category,
    l.track,
    SOURCES.find((source) => source.value === l.source)?.label,
    l.variableHours ? "Variable hours" : l.hours > 0 ? `${l.hours} ${l.hours === 1 ? "hour" : "hours"}` : null,
    l.deadline ? `Due ${l.deadline}` : "Ongoing",
  ].filter(Boolean) as string[];
  return (
    <li className="act-row">
      <div className="act-row-main">
        <h3>{l.title}</h3>
        <p className="act-meta">
          {l.partnerOrgs.map((org) => <span key={org.id}><OrgLink org={org} /></span>)}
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
                  <span key={a.id} className={avatarColor(a.id)}>{a.initials}</span>
                ))}
                {l.signUps > l.avatars.length && <span className="is-more">…</span>}
              </span>
            )}
            {l.signUps} signed up
          </p>
        ) : <p className="act-people">Be the first to join</p>}
        <Link href={l.href} className="act-action" aria-label={`View ${l.title}`}>
          View <span aria-hidden>→</span>
        </Link>
      </div>
    </li>
  );
}

export function ActivitiesBoard({ listings }: { listings: BoardListing[] }) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("");
  const [category, setCategory] = useState("");
  const [track, setTrack] = useState("");

  const categories = [...new Set(
    listings.flatMap((l) => l.category ? [l.category] : [])
  )].sort();

  const tracks = [...new Set(
    listings.flatMap((l) => l.track ? [l.track] : [])
  )].sort();
  const [format, setFormat] = useState<Format | null>(null);


  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return listings.filter((l) => {
      if (source && l.source !== source) return false;
      if (category && l.category !== category) return false;
      if (track && l.track !== track) return false;
      if (format && l.format !== format) return false;
      const text = `${l.title} ${l.host} ${l.partners ?? ""} ${l.description ?? ""} ${l.supports.map((p) => p.name).join(" ")} ${l.keywords}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [listings, query, format, source, category, track]);

  const filtered = !!(query.trim() || format || source || category || track);
  const reset = () => {
    setQuery("");
    setFormat(null);
    setSource("");
    setCategory("");
    setTrack("");
  };

  return (
    <section aria-labelledby="act-open-title">
      <h2 id="act-open-title" className="act-sr">Open opportunities</h2>
      <div className="act-tools">
        <div className="act-search">
          <label htmlFor="act-search" className="act-sr">Search activities</label>
          <LuSearch aria-hidden />
          <input
            id="act-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search activities"
            autoComplete="off"
          />
        </div>
        <div className="act-filters" role="group" aria-label="Opportunity source">
          {SOURCES.map((item) => (
            <Filter
              key={item.value}
              label={item.label}
              pressed={source === item.value}
              onClick={() => setSource(item.value)}
            />
          ))}
        </div>

        <div className="act-refinements">
          <Select
            aria-label="Location"
            value={format ?? ""}
            onChange={(e) => setFormat((e.target.value || null) as Format | null)}
          >
            <option value="">All locations</option>
            <option value="From home">From home</option>
            <option value="In person">In person</option>
          </Select>

          <Select
            aria-label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </Select>

          <Select
            aria-label="Track"
            value={track}
            onChange={(e) => setTrack(e.target.value)}
          >
            <option value="">All tracks</option>
            {tracks.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </Select>


        </div>

        <p className="act-count" aria-live="polite">
          {shown.length} {shown.length === 1 ? "activity" : "activities"}
        </p>
      </div>

      {shown.length > 0 ? (
        <ul className="act-list">
          {shown.map((l) => <Row key={l.id} l={l} />)}
        </ul>
      ) : (
        <div className="act-empty">
          <p>{listings.length === 0 ? "New activities are coming soon." : "No activities match your search and filters."}</p>
          {filtered && <button type="button" onClick={reset}>Clear search and filters</button>}
        </div>
      )}
    </section>
  );
}
