"use client";

import { Select, SearchInput, SegmentedControl, FilterToolbar, EmptyState, Button, buttonClasses, typography } from "@omelora/sunrise";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Org } from "@omelora/sunrise/org-link";
import { OrgLink } from "@/components/org-link";
import { iconColor } from "@omelora/sunrise/org-link";

export type BoardListing = {
  id: string;
  href: string;
  title: string;
  host: string;
  partners: string | null;
  partnerOrgs: Org[];
  source: "Project" | "Partnership" | "Internal" | null;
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

const SOURCES = [
  { label: "All", value: "" },
  { label: "Run by Omelora", value: "omelora" },
  { label: "Run by partners", value: "partner" },
] as const;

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
  ].filter(Boolean) as string[];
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
        ) : <p className="act-people">Be the first to join</p>}
        <Link href={l.href} className={buttonClasses({ variant: "outline", size: "sm" })} aria-label={`View ${l.title}`}>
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
  const [timing, setTiming] = useState("");

  const categories = [...new Set(
    listings.flatMap((l) => l.category ? [l.category] : [])
  )].sort();

  const [format, setFormat] = useState<Format | null>(null);


  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return listings.filter((l) => {
      if (source && (l.source === "Partnership" ? "partner" : "omelora") !== source) return false;
      if (category && l.category !== category) return false;
      if (timing && (l.deadline ? "due" : "ongoing") !== timing) return false;
      if (format && l.format !== format) return false;
      const text = `${l.title} ${l.host} ${l.partners ?? ""} ${l.description ?? ""} ${l.supports.map((p) => p.name).join(" ")} ${l.keywords}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [listings, query, format, source, category, timing]);

  const filtered = !!(query.trim() || format || source || category || timing);
  const reset = () => {
    setQuery("");
    setFormat(null);
    setSource("");
    setCategory("");
    setTiming("");
  };

  return (
    <section aria-labelledby="act-open-title">
      <h2 id="act-open-title" className="act-sr">Open opportunities</h2>
      <FilterToolbar count={
        <span aria-live="polite">
          {shown.length} {shown.length === 1 ? "activity" : "activities"}
        </span>
      }>
        <SearchInput
          id="act-search"
          aria-label="Search activities"
          variant="rounded"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search activities"
          autoComplete="off"
        />
        <div role="group" aria-label="Who runs it">
          <SegmentedControl
            options={SOURCES}
            value={source}
            onValueChange={setSource}
            variant="pill"
          />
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
            aria-label="Timing"
            value={timing}
            onChange={(e) => setTiming(e.target.value)}
          >
            <option value="">Any timing</option>
            <option value="due">Has a due date</option>
            <option value="ongoing">Ongoing</option>
          </Select>


        </div>

        </FilterToolbar>

      {shown.length > 0 ? (
        <ul className="act-list">
          {shown.map((l) => <Row key={l.id} l={l} />)}
        </ul>
      ) : (
        <EmptyState
          description={listings.length === 0
            ? "New activities are coming soon."
            : "No activities match your search and filters."}
          action={filtered && (
            <Button variant="outline" onClick={reset}>
              Clear search and filters
            </Button>
          )}
        />
      )}
    </section>
  );
}
