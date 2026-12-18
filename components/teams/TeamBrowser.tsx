"use client";

import { useState } from "react";
import { LuSearch as Search, LuCheck as Check } from "react-icons/lu";
import type { TeamCard as TeamCardData } from "@/lib/teams";
import { textColor, typography } from "@/styles/typography";
import { TeamCard } from "./TeamCard";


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
      <div className="act-tools">
        <div className="act-search">
          <label htmlFor="team-search" className="act-sr">
            Search teams
          </label>
          <Search aria-hidden />
          <input
            id="team-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search teams"
            autoComplete="off"
          />
        </div>

        <div className="act-filters" role="group" aria-label="Filter teams">
          <button
            type="button"
            className="act-filter"
            aria-pressed={!type}
            onClick={() => setType("")}
          >
            {!type && <Check aria-hidden />}
            All
          </button>

          {types.map((t) => (
            <button
              key={t}
              type="button"
              className="act-filter"
              aria-pressed={type === t}
              onClick={() => setType(type === t ? "" : t)}
            >
              {type === t && <Check aria-hidden />}
              {t}
            </button>
          ))}
        </div>

        <p className="act-count" aria-live="polite">
          {shown.length} {shown.length === 1 ? "team" : "teams"}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className={`${typography.metadata} mt-6 rounded-xl border-2 border-dashed border-border p-6 ${textColor.secondary}`}>No Teams match your search.</p>
      ) : (
        <ul className="oh-projects is-four" style={{ marginTop: "1.25rem" }}>
          {shown.map((team) => <TeamCard key={team.id} team={team} />)}
        </ul>
      )}
    </div>
  );
}
