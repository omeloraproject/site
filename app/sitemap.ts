import type { MetadataRoute } from "next";
import { getPublicProjects } from "@/lib/projects";
import { getApprovedTeams } from "@/lib/teams";
import { getActivities } from "@/lib/activities";

export const dynamic = "force-dynamic";

const SITE = "https://www.omelora.org";

/** Real pages only. Google ignores #anchors, so sections need their own pages to be listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, teams, activities] = await Promise.all([getPublicProjects().catch(() => []), getApprovedTeams().catch(() => []), getActivities().catch(() => [])]);
  return [
    { url: SITE, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/clubs`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE}/advisors`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/handbook`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE}/fiscal-sponsorship`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/bridge`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/volunteer`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/team`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/donate`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/holiday-service-challenge-2026`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/projects`, changeFrequency: "daily", priority: 0.9 },
    ...projects.map((project) => ({
      url: `${SITE}/projects/${project.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...[...new Set(projects.flatMap((p) => (p.center?.href ? [p.center.href] : [])))].map((path) => ({
      url: `${SITE}${path}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    { url: `${SITE}/activities`, changeFrequency: "daily", priority: 0.8 },
    ...activities.filter((a) => a.status === "open").map((a) => ({
      url: `${SITE}/activities/${a.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    { url: `${SITE}/teams`, changeFrequency: "daily", priority: 0.8 },
    ...teams.map((team) => ({
      url: `${SITE}/teams/${team.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];
}
