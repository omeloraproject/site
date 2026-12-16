import type { Metadata } from "next";
import Link from "next/link";
import { getActivities, getPeopleByIds, getProjectLinks, formatShortDate, type Activity } from "@/lib/activities";
import { HOLIDAY_CHALLENGE_2026 as HOLIDAY } from "@/lib/campaigns/holiday-service-challenge-2026";
import { partnersNamed } from "@/lib/partners";
import type { Org } from "@omelora/sunrise/org-link";
import { ActivitiesBoard, type BoardListing } from "./activities-board";
import "./activities.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/activities" },
  title: "Volunteer Activities | Omelora",
  description: "Explore volunteer opportunities from Omelora and other organizations. Browse from home or in person.",
};

function toListing(a: Activity, initialsById: Map<string, string>, projects: Record<string, { name: string; slug: string }>, linkPartners: (text: string | null) => Org[]): BoardListing {
  return {
    id: a.id,
    href: `/activities/${a.slug}`,

    title: a.title,
    host: a.host,
    partners: a.partners,
    partnerOrgs: linkPartners(a.partners),
    format: a.format,
    location: a.format === "In person" ? a.location : null,
    commitment: a.commitment,
    hours: a.hours,
    deadline: formatShortDate(a.endDate),
    description: a.description,
    supports: a.projectIds.flatMap((id) => (projects[id] ? [{ name: projects[id].name, href: `/projects/${projects[id].slug}` }] : [])),
    keywords: [a.track, a.category, a.partners].filter(Boolean).join(" "),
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
  const [people, projects, linkPartners] = await Promise.all([
    getPeopleByIds(joinable.flatMap((a) => a.signUpIds.slice(0, 5))).catch(() => []),
    getProjectLinks().catch(() => ({})),
    partnersNamed(joinable.map((a) => a.partners)),
  ]);
  const initialsById = new Map(people.map((p) => [p.id, p.initials]));

  const today = new Date().toISOString().slice(0, 10);
  const holidayActive = today >= HOLIDAY.startDate && today <= HOLIDAY.endDate;
  const submitUrl = process.env.OPPORTUNITY_FORM_URL?.trim() || null;

  return (
    <main className="act">
      <div className="act-wrap">
        <header className="act-intro">
          <h1>Volunteer Activities</h1>
        </header>

        <ActivitiesBoard listings={joinable.map((a) => toListing(a, initialsById, projects, linkPartners))} />

        {holidayActive && (
          <p className="act-holiday">
            <span>School club?</span> Join the{" "}
            <Link href={HOLIDAY.path}>{HOLIDAY.name}</Link> and raise money for education projects in Nigeria and Uganda.
          </p>
        )}

        {submitUrl && (
          <section className="act-submit" aria-labelledby="act-submit-title">
            <h2 id="act-submit-title">Have an opportunity to share?</h2>
            <p>Tell us about a volunteer opportunity for students. We review every listing before it goes up.</p>
            <a href={submitUrl} target="_blank" rel="noopener noreferrer">Submit an opportunity</a>
          </section>
        )}
      </div>
    </main>
  );
}
