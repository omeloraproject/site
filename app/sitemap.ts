import type { MetadataRoute } from "next";
import { getPublicProjects } from "@/lib/projects";
import { getApprovedTeams } from "@/lib/teams";

const SITE = "https://www.omelora.org";

/** Real pages only. Google ignores #anchors, so sections need their own pages to be listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, teams] = await Promise.all([getPublicProjects().catch(() => []), getApprovedTeams().catch(() => [])]);
  return [
    { url: SITE, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/programs`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/team`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/donate`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/holiday-service-challenge-2026`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/projects`, changeFrequency: "daily", priority: 0.9 },
    ...projects.map((project) => ({
      url: `${SITE}/projects/${project.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    { url: `${SITE}/teams`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE}/teams/new`, changeFrequency: "monthly", priority: 0.6 },
    ...teams.map((team) => ({
      url: `${SITE}/teams/${team.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];
}
