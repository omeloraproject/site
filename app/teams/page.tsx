import { PublicPageHeader } from "@omelora/sunrise";
import type { Metadata } from "next";
import { getApprovedTeams, ORGANIZATION_TYPES } from "@/lib/teams";
import "../activities/activities.css";
import "../site-pages.css";
import "@/components/project-card.css";
import "../projects/projects-page.css";
import { TeamBrowser } from "@/components/teams/TeamBrowser";
import { typography } from "@omelora/sunrise";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/teams" },
  title: "Teams | Omelora",
  description: "Join young people working together to make education more accessible. Start a Team and fundraise for an Omelora project.",
};

export default async function TeamsPage() {
  const teams = await getApprovedTeams();
  return (
    <main className="act">
      <PublicPageHeader
  title="Teams"
  description="Meet the student-led teams helping remove barriers to education."
/>
      <section className="sr-public-content">
        <div className="act-wrap">


          {teams.length ? (
            <TeamBrowser teams={teams} types={ORGANIZATION_TYPES} />
          ) : (
            <p className={typography.metadata}>No teams are listed yet.</p>
          )}
        </div>
      </section>
    </main>
  );
}
