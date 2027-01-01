/**
 * Volunteer activities for /activities. Ported from the activities.omelora.org app.
 * Sign ups live in the Sign Ups table. Only the fields below reach the browser;
 * "Rollup Emails" and other private fields are never read.
 */
import { unstable_cache } from "next/cache";
import { buildProjectSlug, PUBLIC_STATUSES } from "@/lib/projects";
import { opportunityBySlug, opportunityFor } from "@/lib/opportunities";
import { getRecord, listAllRecords, slugifySegment, extractRecordIdFromSlug, escapeFormulaString } from "@/lib/airtable";

type ActivityFields = {
  "Activity Name"?: string;
  Track?: string;
  Type?: string;
  Status?: string;
  Location?: string;
  Description?: string;
  Instructions?: string;
  Category?: string;
  "Slots Max"?: number;
  "Hours Value"?: number;
  "Start Date"?: string;
  "End Date"?: string;
  "Opportunity Source"?: string;
  "Linked Partnerships"?: string[];
  "Linked Claims"?: string[];
  "Linked Projects"?: string[];
  "Completion Workflow"?: string;
  Languages?: string[];
  "Application URL"?: string;
};

type ClaimFields = {
  "Linked Person"?: string[];
  "Linked Activity"?: string[];
  Status?: string;
  "Claimed Date"?: string;
};

type PersonFields = { Email?: string; "First Name"?: string; "Last Name"?: string };

export type Claim = { id: string; createdTime: string; personId: string | null; activityId: string | null; status: string };

export type ActivityStatus = "open" | "full" | "closed";

export type Activity = {
  id: string;
  slug: string;
  title: string;
  host: string;
  partnerIds: string[];
  source: "Project" | "Partnership" | "Internal" | null;
  format: "From home" | "In person" | null;
  location: string | null;
  track: string | null;
  category: string | null;
  description: string | null;
  instructions: string | null;
  hours: number;
  variableHours: boolean;
  startDate: string | null;
  endDate: string | null;
  /** Languages someone needs besides English. */
  languages: string[];
  /** The partner has its own application. The link itself stays in Bridge. */
  needsApplication: boolean;
  slotsTotal: number;
  slotsFilled: number;
  /** Projects this activity supports. */
  projectIds: string[];
  /** Newest first. Person record ids only. */
  signUpIds: string[];
  status: ActivityStatus;
};

export type PublicPerson = { id: string; firstName: string; lastName: string; initials: string };

const ACTIVITY_FIELDS = [
  "Activity Name", "Track", "Type", "Status", "Location", "Description", "Instructions", "Category",
  "Slots Max", "Hours Value", "Start Date", "End Date", "Opportunity Source", "Linked Partnerships", "Linked Claims", "Linked Projects", "Completion Workflow",
  "Languages", "Application URL",
] as const;

function strings(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === "string" && !!v.trim());
  return typeof value === "string" && value.trim() ? [value] : [];
}

/** Same rule as the old board: Virtual, remote or online means from home. Any other real place means in person. */
function formatOf(type: string, location: string): Activity["format"] {
  if (/\b(remote|virtual|online)\b/i.test(type) || /\b(remote|virtual|online|anywhere)\b/i.test(location)) return "From home";
  if (/\bin[ -]person\b/i.test(type)) return "In person";
  if (location && !/^(tbd|tba|n\/a)$/i.test(location)) return "In person";
  return null;
}

/** "Nepali - NE" reads as "Nepali". */
const languageName = (value: string) => value.replace(/\s+-\s+[A-Z-]+$/, "").trim();

/** The due date is a whole day, so an activity stays open until that day has ended everywhere (UTC-12). */
export function isPastDue(endDate: string | null, now = Date.now()): boolean {
  const day = endDate?.slice(0, 10);
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  return day < new Date(now - 12 * 3600_000).toISOString().slice(0, 10);
}

export function isOccupyingClaim(status: string): boolean {
  return ["claimed", "in progress", "pending review", "completed"].includes(status.trim().toLowerCase());
}

/** One sign up per person, newest first, from claims that still hold a spot. */
function signUpsFor(activityId: string, claims: Claim[]): string[] {
  const newest = new Map<string, Claim>();
  for (const c of claims) {
    if (c.activityId !== activityId || !c.personId || !isOccupyingClaim(c.status)) continue;
    const prev = newest.get(c.personId);
    if (!prev || c.createdTime > prev.createdTime) newest.set(c.personId, c);
  }
  return [...newest.values()].sort((a, b) => b.createdTime.localeCompare(a.createdTime)).map((c) => c.personId as string);
}

function mapActivity(record: { id: string; fields: ActivityFields }, claims: Claim[]): Activity | null {
  const f = record.fields;
  const raw = f.Status?.trim().toLowerCase() ?? "";
  // Requested and Submitted are proposals that were never published.
  if (!["active", "open", "full", "closed"].includes(raw)) return null;
  const title = f["Activity Name"]?.trim() || "Untitled activity";
  const signUpIds = signUpsFor(record.id, claims);
  const slotsTotal = typeof f["Slots Max"] === "number" ? f["Slots Max"] : 0;
  // An ongoing role never fills up. Bridge limits each assignment instead.
  const role = opportunityFor(record.id), ongoing = !!role && !f["End Date"];
  const isFull = !ongoing && (raw === "full" || (slotsTotal > 0 && signUpIds.length >= slotsTotal));

  const source = f["Opportunity Source"]?.trim().toLowerCase();
  return {
    id: record.id,
    slug: role?.slug ?? `${slugifySegment(title)}-${record.id}`,
    title: role?.title ?? title,
    host: "Omelora",
    partnerIds: strings(f["Linked Partnerships"]),
    source: source === "project" ? "Project"
      : source === "partnership" ? "Partnership"
      : source === "internal" ? "Internal"
      : null,
    format: formatOf(f.Type ?? "", f.Location?.trim() ?? ""),
    location: f.Location?.trim() || null,
    track: f.Track?.trim() || null,
    category: role?.category ?? (f.Category?.trim() || null),
    description: role?.description ?? (f.Description?.trim() || null),
    instructions: f.Instructions?.trim() || null,
    variableHours: f["Completion Workflow"]?.trim().toLowerCase() === "service evidence",
    hours: typeof f["Hours Value"] === "number" ? f["Hours Value"] : 0,
    startDate: f["Start Date"]?.trim() || null,
    endDate: f["End Date"]?.trim() || null,
    languages: strings(f.Languages).map(languageName).filter((l) => l && l !== "English"),
    needsApplication: source === "partnership" && !!f["Application URL"]?.trim(),
    slotsTotal: ongoing ? 0 : slotsTotal,
    slotsFilled: signUpIds.length,
    projectIds: strings(f["Linked Projects"]),
    signUpIds,
    status: raw === "closed" || isPastDue(f["End Date"] ?? null) ? "closed" : isFull ? "full" : "open",
  };
}

function mapClaim(r: { id: string; createdTime: string; fields: ClaimFields }): Claim {
  return {
    id: r.id,
    createdTime: r.createdTime,
    personId: strings(r.fields["Linked Person"])[0] ?? null,
    activityId: strings(r.fields["Linked Activity"])[0] ?? null,
    status: r.fields.Status?.trim() || "Claimed",
  };
}

async function fetchClaimsByIds(ids: string[]): Promise<Claim[]> {
  const valid = ids.filter((id) => /^rec[a-zA-Z0-9]+$/.test(id));
  const chunks: string[][] = [];
  for (let i = 0; i < valid.length; i += 50) chunks.push(valid.slice(i, i + 50));
  const pages = await Promise.all(
    chunks.map((chunk) => listAllRecords<ClaimFields>("Sign Ups", { filterByFormula: `OR(${chunk.map((id) => `RECORD_ID()='${id}'`).join(",")})` })),
  );
  return pages.flat().map(mapClaim);
}

/** Every published activity, with sign ups counted from Claims. Cached for five minutes. */
export const getActivities = unstable_cache(
  async (): Promise<Activity[]> => {
    const [records, claimRecords] = await Promise.all([
      listAllRecords<ActivityFields>("Activities"),
      listAllRecords<ClaimFields>("Sign Ups"),
    ]);
    const claims = claimRecords.map(mapClaim);
    return records.map((r) => mapActivity(r, claims)).filter((a): a is Activity => !!a);
  },
  ["public-activities-v7"],
  { revalidate: 300 },
);

/** Public project names and page slugs, for "Supports" links. Cached for five minutes. */
export const getProjectLinks = unstable_cache(
  async (): Promise<Record<string, { name: string; slug: string }>> => {
    const records = await listAllRecords<{ "Project Name"?: string }>("Projects", {
      filterByFormula: `OR(${PUBLIC_STATUSES.map((st) => `{Status}='${st}'`).join(",")})`,
    });
    const out: Record<string, { name: string; slug: string }> = {};
    for (const r of records) {
      const name = r.fields["Project Name"]?.trim();
      if (name) out[r.id] = { name, slug: buildProjectSlug(name, r.id) };
    }
    return out;
  },
  ["activity-project-links-v1"],
  { revalidate: 300 },
);

/** One activity and its claims, read fresh from Airtable. Used by the detail page and sign up checks. */
export async function loadActivity(id: string): Promise<{ activity: Activity; claims: Claim[] } | null> {
  const record = await getRecord<ActivityFields>("Activities", id);
  if (!record) return null;
  const fields: ActivityFields = {};
  for (const key of ACTIVITY_FIELDS) if (record.fields[key] !== undefined) (fields as Record<string, unknown>)[key] = record.fields[key];
  const claims = await fetchClaimsByIds(fields["Linked Claims"] ?? []);
  const activity = mapActivity({ id: record.id, fields }, claims);
  return activity ? { activity, claims } : null;
}

/** Resolves short role addresses and "<name>-recXXXX" slugs, including old activities.omelora.org links. */
export async function getActivityBySlug(slug: string): Promise<Activity | null> {
  const id = opportunityBySlug(slug)?.id ?? extractRecordIdFromSlug(slug);
  return id ? (await loadActivity(id))?.activity ?? null : null;
}

function toPublicPerson(r: { id: string; fields: PersonFields }): PublicPerson {
  const firstName = r.fields["First Name"]?.trim() || "";
  const lastName = r.fields["Last Name"]?.trim() || "";
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "?";
  return { id: r.id, firstName, lastName, initials };
}

/** Names and initials for avatar circles. Emails are not returned. Cached for an hour. */
export const getPeopleByIds = unstable_cache(
  async (ids: string[]): Promise<PublicPerson[]> => {
    const valid = [...new Set(ids.filter((id) => /^rec[a-zA-Z0-9]+$/.test(id)))];
    if (valid.length === 0) return [];
    const chunks: string[][] = [];
    for (let i = 0; i < valid.length; i += 50) chunks.push(valid.slice(i, i + 50));
    const pages = await Promise.all(
      chunks.map((chunk) => listAllRecords<PersonFields>("People", { filterByFormula: `OR(${chunk.map((id) => `RECORD_ID()='${id}'`).join(",")})` })),
    );
    return pages.flat().map(toPublicPerson);
  },
  ["activity-people-v1"],
  { revalidate: 3600 },
);

/** Fresh People lookup by email. The caller decides what to send back. */
export async function findPersonByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const records = await listAllRecords<PersonFields>("People", {
    filterByFormula: `LOWER({Email})=LOWER('${escapeFormulaString(normalized)}')`,
  });
  const record = records[0];
  if (!record) return null;
  const p = toPublicPerson(record);
  const displayName = [p.firstName, p.lastName].filter(Boolean).join(" ") || "Volunteer";
  return { ...p, displayName, email: record.fields.Email?.trim() || normalized };
}

/** "Jordan L." */
export function shortName(p: PublicPerson): string {
  const first = p.firstName || "Volunteer";
  return p.lastName ? `${first} ${p.lastName[0].toUpperCase()}.` : first;
}

export function formatShortDate(iso: string | null): string | null {
  if (!iso) return null;
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(y !== new Date().getFullYear() ? { year: "numeric" } : {}),
  });
}

export const BRIDGE_URL = process.env.NEXT_PUBLIC_BRIDGE_URL || "https://bridge.omelora.org";
