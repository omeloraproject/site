import { PublicPageHeader, buttonClasses, typography } from "@omelora/sunrise";
import type { Metadata } from "next";
import Link from "next/link";
import { getActivities, getPeopleByIds, getProjectLinks, formatShortDate, type Activity } from "@/lib/activities";
import { getPartnershipsById } from "@/lib/partners";
import type { Org } from "@omelora/sunrise/org-link";
import { ActivitiesBoard, type BoardListing } from "./activities-board";
import "./activities.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/activities" },
  title: "Volunteer Activities | Omelora",
  description: "Explore volunteer opportunities from Omelora and other organizations. Browse from home or in person.",
};

function toListing(a: Activity, initialsById: Map<string, string>, projects: Record<string, { name: string; slug: string }>, partnerships: Record<string, Org>): BoardListing {
  return {
    id: a.id,
    href: `/activities/${a.slug}`,

    title: a.title,
    host: a.host,
    partners: a.partnerIds
      .map((id) => partnerships[id]?.name)
      .filter(Boolean).join(", ") || null,
    source: a.source,
    category: a.category,
    track: a.track,
    partnerOrgs: a.partnerIds.flatMap(
      (id) => partnerships[id] ? [partnerships[id]] : []
    ),
    format: a.format,
    location: a.format === "In person" ? a.location : null,
    hours: a.hours,
    variableHours: a.variableHours,
    deadline: formatShortDate(a.endDate),
    description: a.description,
    supports: a.projectIds.flatMap((id) => (projects[id] ? [{ name: projects[id].name, href: `/projects/${projects[id].slug}` }] : [])),
    keywords: [a.track, a.category, a.source].filter(Boolean).join(" "),
    signUps: a.slotsFilled,
    avatars: a.signUpIds.slice(0, 5).flatMap((id) => {
      const initials = initialsById.get(id);
      return initials ? [{ id, initials }] : [];
    }),
  };
}

export default async function ActivitiesPage() {
  const activities = await getActivities().catch((err) => (console.error("[activities]", err), [] as Activity[]));
  // The board only shows what people can join. Full and closed activities keep their detail pages.
  const joinable = activities.filter((a) => a.status === "open");
  const [people, projects, partnerships] = await Promise.all([
    getPeopleByIds(joinable.flatMap((a) => a.signUpIds.slice(0, 5))).catch(() => []),
    getProjectLinks().catch(() => ({})),
    getPartnershipsById(),
  ]);
  const initialsById = new Map(people.map((p) => [p.id, p.initials]));

  const submitUrl = process.env.OPPORTUNITY_FORM_URL?.trim() || null;

  return (
    <main className="act act-board">
      <PublicPageHeader
  title="Volunteer Activities"
  description="Explore opportunities to give your time and help remove barriers to education."
/>
      <div className="sr-public-content act-wrap">


        <ActivitiesBoard listings={joinable.map((a) => toListing(a, initialsById, projects, partnerships))} />

        <p className="act-holiday">
          <span>In a school club?</span> <Link href="/projects">Sign up your club</Link> to fundraise for an education project.
        </p>

        {submitUrl && (
          <section className="act-submit" aria-labelledby="act-submit-title">
            <h2 id="act-submit-title" className={typography.sectionTitle}>Have an opportunity to share?</h2>
            <p>Tell us about a volunteer opportunity for students. We review every listing before it goes up.</p>
            <a href={submitUrl} className={buttonClasses({ variant: "outline" })} target="_blank" rel="noopener noreferrer">Submit an opportunity</a>
          </section>
        )}
      </div>
    </main>
  );
}
