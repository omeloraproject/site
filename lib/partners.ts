import { unstable_cache } from "next/cache";
import type { Org } from "@omelora/sunrise/org-link";
import { extractRecordIdFromSlug, getRecord, listAllRecords } from "@/lib/airtable";
import { isPublicPartner, partnerOrg, partnerPath, readableLocation, type PartnerFields } from "@/lib/orgs";
import { getPublicProjects, type ProjectSummary } from "@/lib/projects";

export type PartnerPage = { org: Org; path: string; location: string | null; description: string | null; projects: ProjectSummary[] };

/** One Active partner with its public projects. Null when missing or not Active. */
export async function getPartnerBySlug(slug: string): Promise<PartnerPage | null> {
  const id = extractRecordIdFromSlug(slug);
  if (!id) return null;
  const record = await getRecord<PartnerFields>("Partnerships", id);
  const org = record && isPublicPartner(record.fields) ? partnerOrg(record.id, record.fields) : null;
  if (!record || !org) return null;
  const projects = (await getPublicProjects()).filter((p) => p.center?.id === record.id);
  return { org, path: partnerPath(org.name, record.id), location: readableLocation(record.fields.Location), description: record.fields.Description?.trim() || null, projects };
}

/** Public organizations indexed by Airtable record ID. */
export const getPartnershipsById = unstable_cache(
  async (): Promise<Record<string, Org>> => {
    const rows = await listAllRecords<PartnerFields>("Partnerships");

    return Object.fromEntries(rows.flatMap((r) => {
      const org = isPublicPartner(r.fields)
        ? partnerOrg(r.id, r.fields)
        : null;

      return org ? [[r.id, org]] : [];
    }));
  },
  ["partnerships-by-id-v1"],
  { revalidate: 300 },
);
