import {
  countsTowardTotals,
  extractRecordIdFromSlug,
  fetchAllDonations,
  getRecord,
  listAllRecords,
  slugifySegment,
  type Donation,
} from "@/lib/airtable";
import type { Org } from "@omelora/sunrise/org-link";
import { partnerOrg, type PartnerFields } from "@/lib/orgs";
import { photoUrl } from "@/lib/photos";
import { PROOF, publicStatus } from "@/lib/proof";

type Thumb = { url: string; width?: number; height?: number };
type Attachment = { id?: string; url: string; width?: number; height?: number; thumbnails?: { large?: Thumb; full?: Thumb } };

/** One project photo. `src` is the full image; `thumb` is Airtable's 512px "large" thumbnail. */
export type ProjectPhoto = { id: string; src: string; thumb: string; width: number | null; height: number | null };

type ProjectFields = {
  "Project Name"?: string;
  Slug?: string;
  Status?: string;
  "Linked Center"?: string[];
  Thumbnail?: Attachment[];
  "Project Description"?: string;
  "Project Summary"?: string;
  /** Short title for the homepage card. Falls back to Project Name. */
  "Card title"?: string;
  /** One or two sentences for the homepage card. */
  Summary?: string;
  "Linked Activities"?: string[];
  "Impact Report"?: string;
  "Fundraising Goal"?: number;
  /** How many clubs the project hopes for. */
  "Club Target"?: number;
  "Campaign Start"?: string;
  "Campaign End"?: string;
  /** Checked while clubs can sign up from the project page. */
  "Registration Open"?: boolean;
};

type ActivityFields = {
  "Activity Name"?: string;
  Track?: string;
  Type?: string;
  Location?: string;
  Status?: string;
};

const ACTIVITIES_URL = process.env.NEXT_PUBLIC_ACTIVITIES_URL ?? "/activities";

export type Supporter = { id: string; name: string; date: string; amount: number };

export type RelatedActivity = { id: string; title: string; track: string | null; where: string | null; url: string };

export type ProjectPage = {
  id: string;
  slug: string;
  name: string;
  /** Card sentence from the Summary field. */
  cardSummary: string | null;
  /** Every photo in the Thumbnail field, in Airtable order, each attachment once. The first is the lead photo. */
  photos: ProjectPhoto[];
  summary: string | null;
  description: string | null;
  imageUrl: string | null;
  /** The partner center, ready to link. */
  center: Org | null;
  centerName: string | null;
  centerLocation: string | null;
  centerDescription: string | null;
  impactReport: string | null;
  country: string | null;
  status: string | null;
  /** Fundraising Goal in dollars. 0 when blank. */
  goal: number;
  /** 0 when blank. */
  clubTarget: number;
  /** "Jan 1 to Feb 28", or null without both dates. */
  dates: string | null;
  /** Clubs can sign up on the project page. */
  signUpOpen: boolean;
  amountRaised: number;
  supporters: Supporter[];
  supporterCount: number;
  activities: RelatedActivity[];
};

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const image = (a?: Attachment[]) => a?.[0]?.thumbnails?.large?.url || a?.[0]?.url || null;

/** All attachments as gallery photos, in order, deduplicated by attachment id (or URL when there is no id). */
function photosFrom(a?: Attachment[]): ProjectPhoto[] {
  const seen = new Set<string>();
  const out: ProjectPhoto[] = [];
  for (const att of a ?? []) {
    const key = att.id ?? att.url;
    if (!att.url || seen.has(key)) continue;
    seen.add(key);
    const full = att.thumbnails?.full;
    out.push({
      id: key,
      src: full?.url || att.url,
      thumb: att.thumbnails?.large?.url || att.url,
      width: full?.width ?? att.width ?? null,
      height: full?.height ?? att.height ?? null,
    });
  }
  return out;
}

export function buildProjectSlug(name: string, id: string): string {
  // Drop apostrophes so "Martina's" becomes "martinas", not "martina-s".
  const part = slugifySegment(name.replace(/['’]/g, ""));
  return part ? `${part}-${id}` : id;
}

function canonicalProjectSlug(fields: ProjectFields, id: string): string {
  const stored = fields.Slug?.trim();
  if (stored && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(stored)) {
    return stored;
  }
  return buildProjectSlug(fields["Project Name"]?.trim() || "Project", id);
}

function firstName(name: string) {
  return name === "Anonymous" ? "Anonymous" : name.split(/\s+/)[0] || "Someone";
}

/** Only Verified gifts count. Pending orders do not reserve items. */
function verifiedForProject(donations: Donation[], projectId: string) {
  return donations.filter((d) => d.projectId === projectId && countsTowardTotals(d.status));
}

/** "Jan 1 to Feb 28" from two Airtable dates. */
function dateRange(start?: string, end?: string): string | null {
  if (!start || !end) return null;
  const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `${day(start)} to ${day(end)}`;
}

const goalFor = (fields: ProjectFields) => (num(fields["Fundraising Goal"]) > 0 ? num(fields["Fundraising Goal"]) : 0);

/** Country from a partner Location like "Nsukka, Enugu, Nigeria". US places written "Bronx, NY" count as United States. */
export function countryFromLocation(location: string | null | undefined): string | null {
  // Some partners write "Country: Uganda District: Budaka …".
  const labeled = location?.match(/Country:\s*(.+?)(?=\s+[A-Z][\w-]*:|$)/);
  if (labeled) return labeled[1].trim() || null;
  const last = location?.split(",").pop()?.trim();
  if (!last) return null;
  if (/^[A-Z]{2}$/.test(last) || /^(usa|u\.s\.a?\.?|us|united states( of america)?)$/i.test(last)) return "United States";
  return last;
}

export async function getProjectBySlug(slug: string): Promise<ProjectPage | null> {
  const legacyId = extractRecordIdFromSlug(slug);
  let record = legacyId
    ? await getRecord<ProjectFields>("Projects", legacyId)
    : null;

  if (!record) {
    const records = await listAllRecords<ProjectFields>("Projects", {
      filterByFormula: `OR(${PUBLIC_STATUSES.map(s => `{Status}='${s}'`).join(",")})`,
    });

    const matches = records.filter(r =>
      canonicalProjectSlug(r.fields, r.id) === slug
    );

    if (matches.length !== 1) return null;
    record = matches[0];
  }

  if (!PUBLIC_STATUSES.includes(record.fields.Status?.trim() ?? "")) return null;

  const id = record.id;
  const f = record.fields;
  const centerId = f["Linked Center"]?.[0];
  const activityIds = f["Linked Activities"] ?? [];
  const [center, allDonations, activityRecords] = await Promise.all([
    centerId ? getRecord<PartnerFields>("Partnerships", centerId) : Promise.resolve(null),
    fetchAllDonations(),
    activityIds.length
      ? listAllRecords<ActivityFields>("Activities", {
          filterByFormula: `OR(${activityIds.slice(0, 50).map((a) => `RECORD_ID()='${a}'`).join(",")})`,
        })
      : Promise.resolve([]),
  ]);
  // Open activities only, linking to the public Activities board.
  const activities: RelatedActivity[] = activityRecords
    .filter((a) => ["open", "active"].includes(a.fields.Status?.trim().toLowerCase() ?? ""))
    .map((a) => {
      const title = a.fields["Activity Name"]?.trim() || "Activity";
      const location = a.fields.Location?.trim() || null;
      return {
        id: a.id,
        title,
        track: a.fields.Track?.trim() || null,
        where: location && !/^(tbd|n\/a)$/i.test(location) ? location : null,
        url: `${ACTIVITIES_URL}/${slugifySegment(title.replace(/['’]/g, ""))}-${a.id}`,
      };
    });
  const name = f["Project Name"]?.trim() || "Project";
  const donations = verifiedForProject(allDonations, id);
  const status = publicStatus(id, f.Status);
  const centerLocation = center?.fields.Location?.trim() || null;

  return {
    id,
    slug: canonicalProjectSlug(f, id),
    name,
    cardSummary: f.Summary?.trim() || null,
    photos: photosFrom(f.Thumbnail),
    summary: f["Project Summary"]?.trim() || null,
    description: f["Project Description"]?.trim() || null,
    imageUrl: image(f.Thumbnail),
    center: center ? partnerOrg(center.id, center.fields) : null,
    centerName: center?.fields.Name?.trim() || null,
    centerLocation,
    centerDescription: center?.fields.Description?.trim() || null,
    impactReport: f["Impact Report"]?.trim() || null,
    country: countryFromLocation(centerLocation),
    status,
    goal: goalFor(f),
    clubTarget: num(f["Club Target"]),
    dates: dateRange(f["Campaign Start"], f["Campaign End"]),
    signUpOpen: f["Registration Open"] === true && f.Status?.trim() !== "Completed",
    amountRaised: donations.reduce((sum, d) => sum + d.value, 0),
    supporterCount: donations.length,
    activities,
    supporters: donations.slice(0, 6).map((d) => ({
      amount: d.value,
      id: d.id,
      name: firstName(d.donorName),
      date: d.donationDate,
    })),
  };
}


export type ProjectSummary = {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  imageUrl: string | null;
  status: string | null;
  /** The partner center, ready to link. */
  center: Org | null;
  centerName: string | null;
  centerLocation: string | null;
  country: string | null;
  amountRaised: number;
  goal: number;
  /** Clubs can sign up on the project page. */
  signUpOpen: boolean;
  /** Homepage card title: Card title, else the project name. */
  cardTitle: string;
  /** Homepage card text from the Summary field. */
  cardSummary: string | null;
};

/** Project statuses shown on the public site. Earlier pipeline stages, Paused and Cancelled stay private. */
export const PUBLIC_STATUSES = ["Confirmed", "Active", "Review", "Completed"];

type ProjectRecord = { id: string; createdTime: string; fields: ProjectFields };

/** Donations and Partners, read once and shared by every card on a page. */
async function loadSharedData() {
  const [donations, partners] = await Promise.all([
    fetchAllDonations(),
    listAllRecords<PartnerFields>("Partnerships"),
  ]);
  return { donations, partners: new Map(partners.map((p) => [p.id, p.fields])) };
}

function toSummary(record: ProjectRecord, data: Awaited<ReturnType<typeof loadSharedData>>): ProjectSummary {
  const donations = verifiedForProject(data.donations, record.id);
  const name = record.fields["Project Name"]?.trim() || "Project";
  const centerId = record.fields["Linked Center"]?.[0] ?? "";
  const center = data.partners.get(centerId);
  const centerLocation = center?.Location?.trim() || null;
  const status = publicStatus(record.id, record.fields.Status);
  return {
    id: record.id,
    slug: canonicalProjectSlug(record.fields, record.id),
    name,
    summary: record.fields["Project Summary"]?.trim() || null,
    // A finished project leads with the delivery.
    imageUrl: (status === "Completed" && PROOF[record.id]?.photos[0]?.src) || photoUrl("project", record.id, record.fields.Thumbnail),
    status,
    center: center ? partnerOrg(centerId, center) : null,
    centerName: center?.Name?.trim() || null,
    centerLocation,
    country: countryFromLocation(centerLocation),
    amountRaised: donations.reduce((sum, d) => sum + d.value, 0),
    goal: goalFor(record.fields),
    signUpOpen: record.fields["Registration Open"] === true && record.fields.Status?.trim() !== "Completed",
    cardTitle: record.fields["Card title"]?.trim() || name,
    // Finished projects often have only their results written down, and that's the part worth showing.
    cardSummary: record.fields.Summary?.trim() || (status === "Completed" ? record.fields["Project Summary"]?.trim() : null) || null,
  };
}

async function summariesFor(records: ProjectRecord[]): Promise<ProjectSummary[]> {
  if (!records.length) return [];
  const data = await loadSharedData();
  return records.map((record) => toSummary(record, data));
}

const byIds = (ids: string[]) => `OR(${ids.map((id) => `RECORD_ID()='${id}'`).join(",")})`;

/** Every public project for the /projects list: open ones first, then completed, newest first within each. */
export async function getPublicProjects(): Promise<ProjectSummary[]> {
  const records = await listAllRecords<ProjectFields>("Projects", {
    filterByFormula: `OR(${PUBLIC_STATUSES.map((s) => `{Status}='${s}'`).join(",")})`,
  });
  const done = (r: ProjectRecord) => Number(publicStatus(r.id, r.fields.Status) === "Completed");
  records.sort(
    (a, b) =>
      done(a) - done(b) ||
      b.createdTime.localeCompare(a.createdTime)
  );
  return summariesFor(records);
}

/** Public projects by id, for Team pages. Private or unknown projects are left out. */
export async function getPublicProjectsByIds(ids: string[]): Promise<ProjectSummary[]> {
  const unique = [...new Set(ids)].filter((id) => /^rec[a-zA-Z0-9]+$/.test(id)).slice(0, 50);
  if (!unique.length) return [];
  const records = await listAllRecords<ProjectFields>("Projects", { filterByFormula: byIds(unique) });
  return summariesFor(records.filter((r) => PUBLIC_STATUSES.includes(r.fields.Status?.trim() ?? "")));
}
