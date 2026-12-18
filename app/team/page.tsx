import { PublicPageHeader } from "@omelora/sunrise";
import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { TeamGrid } from "@/components/team-grid";
import { getTeam } from "@/lib/team";
import "../home.css";
import "../site-pages.css";

export const metadata: Metadata = {
  alternates: { canonical: "/team" },
  title: "Leadership | Omelora",
  description: "Meet the youth leaders who run Omelora's programs, chapters and partnerships.",
};

// Errors are caught outside the cache, so one failed read doesn't leave the page empty for five minutes.
const getCachedTeam = unstable_cache(getTeam, ["team-page-v2"], {
  revalidate: 300,
});

export default async function TeamPage() {
  const team = await getCachedTeam().catch((err) => (console.error("[team]", err), []));
  return (
    <>
      <PublicPageHeader
  title="Leadership"
  description="Omelora is youth-led from the top. Meet the leaders behind our programs."
/>
      <section className="sr-public-content sp-section">
        <div className="sp-wrap">
          {team.length > 0 ? <TeamGrid members={team} /> : <p className="sp-prose">Our leadership page is being updated.</p>}
        </div>
      </section>
    </>
  );
}
