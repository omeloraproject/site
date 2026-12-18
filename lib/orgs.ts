import type { Org } from "@omelora/sunrise/org-link";
import { slugifySegment } from "@/lib/airtable";

/** Airtable Partners fields the public site reads. Staff contacts are never read. */
export type PartnerFields = {
  Name?: string;
  Location?: string;
  Description?: string;
  Status?: string[] | string;
  Thumbnail?: { url: string; thumbnails?: { large?: { url: string } } }[];
};

const slug = (name: string, id: string) => {
  const part = slugifySegment(name.replace(/['’]/g, ""));
  return part ? `${part}-${id}` : id;
};

export const partnerPath = (name: string, id: string) => `/partners/${slug(name, id)}`;

/** Only Active partners have a public page. */
export const isPublicPartner = (fields: PartnerFields) => (Array.isArray(fields.Status) ? fields.Status : [fields.Status]).some(status => status?.trim().toLowerCase() === "active");

/** A partner center, ready for <PartnerLink>. No link unless it has a public page. */
export function partnerOrg(id: string, fields: PartnerFields): Org | null {
  const name = fields.Name?.trim();
  if (!name) return null;
  const photo = fields.Thumbnail?.[0];
  return { id, name, imageUrl: photo?.thumbnails?.large?.url ?? photo?.url ?? null, href: isPublicPartner(fields) ? partnerPath(name, id) : null };
}

/** A team, ready for <OrgLink>. Pass slug null for a team without a public page yet. */
export const teamOrg = (team: { id: string; name: string; slug: string | null; logoUrl: string | null }): Org => ({
  id: team.id,
  name: team.name,
  imageUrl: team.logoUrl,
  href: team.slug ? `/teams/${team.slug}` : null,
});

/** "Country: Uganda District: Budaka …" reads as "Budaka, Uganda". Other locations stay as written. */
export function readableLocation(location: string | null | undefined): string | null {
  if (!location?.trim()) return null;
  const field = (key: string) => location.match(new RegExp(`${key}:\\s*(.+?)(?=\\s+[A-Z][\\w-]*:|$)`))?.[1]?.trim();
  const country = field("Country");
  if (!country) return location.trim();
  return [field("District"), country].filter(Boolean).join(", ");
}
