"use client";

import { useState } from "react";
import { LuSearch as Search } from "react-icons/lu";
import type { TeamCard as TeamCardData } from "@/lib/teams";
import { textColor, typography } from "@/styles/typography";
import { TeamCard } from "./TeamCard";

const field = "h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:border-bridge-action focus-visible:ring-2 focus-visible:ring-bridge-action/20";

export function TeamBrowser({ teams, types }: { teams: TeamCardData[]; types: readonly string[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const shown = teams.filter((t) => {
    const q = query.trim().toLowerCase();
    if (q && ![t.name, t.organizationName, t.location].some((v) => v?.toLowerCase().includes(q))) return false;
    if (type && t.organizationType !== type) return false;
    return true;
  });
  return (
    <div>
      {teams.length > 1 && <div className="mb-6 flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search Teams</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Teams by name, school or place" className={`${field} w-full pl-9`} />
        </label>
        <label>
          <span className="sr-only">Organization type</span>
          <select value={type} onChange={(e) => setType(e.target.value)} className={`${field} w-full sm:w-56`}>
            <option value="">All Teams</option>
            {types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>}
      {shown.length === 0 ? (
        <p className={`${typography.metadata} mt-6 rounded-xl border-2 border-dashed border-border p-6 ${textColor.secondary}`}>No Teams match your search.</p>
      ) : (
        <ul className="oh-projects is-four">
          {shown.map((team) => <TeamCard key={team.id} team={team} />)}
        </ul>
      )}
    </div>
  );
}
