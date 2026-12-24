import { PublicPageHeader, buttonClasses, typography } from "@omelora/sunrise";
import type { Metadata } from "next";
import Link from "next/link";
import { getActivities, getPeopleByIds, getProjectLinks, formatShortDate, type Activity } from "@/lib/activities";
import { getPartnershipsById } from "@/lib/partners";
import { JOIN_PATH, openActivities } from "@/lib/volunteering";
import type { Org } from "@omelora/sunrise/org-link";
import { ActivitiesBoard, type BoardListing } from "./activities-board";
import "./activities.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/activities" },
  title: "Volunteer Activities | Omelora",
  description: "Volunteer activities from Omelora and the education organizations we work with. See who runs each one, how long it takes and when it's due.",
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
    partnerOrgs: a.partnerIds.flatMap(
      (id) => partnerships[id] ? [partnerships[id]] : []
    ),
    format: a.format,
    location: a.format === "In person" ? a.location : null,
    hours: a.hours,
    variableHours: a.variableHours,
    deadline: formatShortDate(a.endDate),
    languages: a.languages,
    needsApplication: a.needsApplication,
    description: a.description,
    supports: a.projectIds.flatMap((id) => (projects[id] ? [{ name: projects[id].name, href: `/projects/${projects[id].slug}` }] : [])),
    keywords: [a.track, a.category, a.source, ...a.languages].filter(Boolean).join(" "),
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
  const joinable = openActivities(activities);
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
  description="Give your time to help more students learn. Some activities are run by Omelora, and some by education organizations we work with."
/>
      <div className="sr-public-content act-wrap">


        <ActivitiesBoard listings={joinable.map((a) => toListing(a, initialsById, projects, partnerships))} />

        <p className="act-holiday">
          <span>New here?</span> <Link href="/volunteer">See how volunteering works</Link>, or <Link href={JOIN_PATH}>join as a volunteer</Link>. You only do it once. In a school club? <Link href="/clubs">Raise money together</Link>.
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
