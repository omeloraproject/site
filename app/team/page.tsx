import { PublicPageHeader } from "@omelora/sunrise";
import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { TeamGrid } from "@/components/team-grid";
import { getTeam } from "@/lib/team";
import { TRUST } from "@/lib/trust";
import "../home.css";
import "../site-pages.css";

export const metadata: Metadata = {
  alternates: { canonical: "/team" },
  title: "Our Leadership | Omelora",
  description: "Meet the youth leaders who run Omelora's projects, volunteering and partnerships.",
};

// Errors are caught outside the cache, so one failed read doesn't leave the page empty for five minutes.
const getCachedTeam = unstable_cache(getTeam, ["team-page-v2"], {
  revalidate: 300,
});

export default async function TeamPage() {
  const team = await getCachedTeam().catch((err) => (console.error("[team]", err), []));
  const adult = TRUST.responsibleAdult;
  return (
    <main>
      <PublicPageHeader
  title="Our Leadership"
  description="Omelora is youth-led from the top. Meet the leaders behind our programs."
/>
      <section className="sr-public-content sp-section">
        <div className="sp-wrap">
          {team.length > 0 ? <TeamGrid members={team} /> : <p className="sp-prose">Our leadership page is being updated.</p>}
          {adult ? <p className="sp-advisor">Our adult advisor is {adult.profileUrl ? <a href={adult.profileUrl}>{adult.name}</a> : adult.name}, who helps guide Omelora&apos;s direction. Teachers and parents can write to <a href={`mailto:${adult.email}`}>{adult.email}</a>.</p> : null}
        </div>
      </section>
    </main>
  );
}
