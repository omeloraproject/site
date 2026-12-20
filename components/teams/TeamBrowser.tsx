"use client";

import { useState } from "react";
import type { TeamCard as TeamCardData } from "@/lib/teams";
import { SearchInput, SegmentedControl, FilterToolbar, EmptyState } from "@omelora/sunrise";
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
      <FilterToolbar count={
        <span aria-live="polite">
          {shown.length} {shown.length === 1 ? "team" : "teams"}
        </span>
      }>
        <SearchInput
          id="team-search"
          aria-label="Search teams"
          variant="rounded"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search teams"
          autoComplete="off"
        />
        <div role="group" aria-label="Filter teams">
          <SegmentedControl
            options={[
              { label: "All", value: "" },
              ...types.map((t) => ({ label: t, value: t })),
            ]}
            value={type}
            onValueChange={(value) => setType(type === value ? "" : value)}
            variant="pill"
          />
        </div>
      </FilterToolbar>

      {shown.length === 0 ? (
        <EmptyState description="No teams match your search." />
      ) : (
        <ul className="oh-projects is-four" style={{ marginTop: "1.25rem" }}>
          {shown.map((team) => <TeamCard key={team.id} team={team} />)}
        </ul>
      )}
    </div>
  );
}
