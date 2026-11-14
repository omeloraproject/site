import {
  countsTowardTotals,
  extractRecordIdFromSlug,
  fetchAllDonations,
  getRecord,
  listAllRecords,
  slugifySegment,
  type Donation,
} from "@/lib/airtable";
import { parseItemLines, remainingFor, type SupplyForCart } from "@/lib/projectCart";

type Thumb = { url: string; width?: number; height?: number };
type Attachment = { id?: string; url: string; width?: number; height?: number; thumbnails?: { large?: Thumb; full?: Thumb } };

/** One project photo. `src` is the full image; `thumb` is Airtable's 512px "large" thumbnail. */
export type ProjectPhoto = { id: string; src: string; thumb: string; width: number | null; height: number | null };

type ProjectFields = {
  "Project Name"?: string;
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
};

type ActivityFields = {
  "Activity Name"?: string;
  Track?: string;
  Type?: string;
  Location?: string;
  Status?: string;
};

const ACTIVITIES_URL = process.env.NEXT_PUBLIC_ACTIVITIES_URL ?? "https://activities.omelora.org";

type SupplyFields = {
  "Supply Name"?: string;
  Project?: string[];
  Image?: Attachment[];
  Description?: string;
  "Quantity Needed"?: number;
  "Unit Cost"?: number;
  "Delivery Cost"?: number;
  "Sponsorship Price"?: number;
  "Quantity Sourced In-Kind"?: number;
  "Quantity Delivered"?: number;
  Status?: string;
};

type PartnerFields = { Name?: string; Location?: string; Description?: string };

export type ProjectItem = SupplyForCart & {
  description: string | null;
  imageUrl: string | null;
  funded: number;
  remaining: number;
  /** Staff-set Supplies status, such as Ordered or Delivered. */
  supplyStatus: string | null;
  delivered: number;
};

/**
 * Fulfillment stage, from what staff record in Airtable:
 * 0 Fundraising, 1 Purchasing (an item is Ordered), 2 Delivering (an item is
 * Delivered or has a delivered quantity), 3 Completed (project status).
 */
export type FulfillmentStage = 0 | 1 | 2 | 3;

export type Supporter = { id: string; name: string; summary: string; date: string; amount: number };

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
  centerName: string | null;
  centerLocation: string | null;
  centerDescription: string | null;
  impactReport: string | null;
  country: string | null;
  status: string | null;
  /** Total cost of the items still needed after in-kind gifts. 0 when there are no priced items. */
  goal: number;
  stage: FulfillmentStage;
  items: ProjectItem[];
  itemsNeeded: number;
  itemsFunded: number;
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

/** Price a donor pays per item: Sponsorship Price, else unit plus delivery cost. */
function itemPrice(fields: SupplyFields): number {
  const sponsorship = num(fields["Sponsorship Price"]);
  return sponsorship > 0 ? sponsorship : num(fields["Unit Cost"]) + num(fields["Delivery Cost"]);
}

function firstName(name: string) {
  return name === "Anonymous" ? "Anonymous" : name.split(/\s+/)[0] || "Someone";
}

/** Only Verified gifts count. Pending orders do not reserve items. */
function verifiedForProject(donations: Donation[], projectId: string) {
  return donations.filter((d) => d.projectId === projectId && countsTowardTotals(d.status));
}

type SupplyRecord = { id: string; fields: SupplyFields };

/** Items for one project, with verified funded counts. Works on already-loaded records. */
function buildItems(projectId: string, supplies: SupplyRecord[], donations: Donation[]) {
  const verified = verifiedForProject(donations, projectId);
  const funded = new Map<string, number>();
  for (const donation of verified) {
    for (const [id, quantity] of parseItemLines(donation.items)) funded.set(id, (funded.get(id) ?? 0) + quantity);
  }
  const items: ProjectItem[] = supplies
    .filter((record) => (record.fields.Project ?? []).includes(projectId) && record.fields.Status?.toLowerCase() !== "hidden")
    .map((record) => {
      const f = record.fields;
      const supply: SupplyForCart = {
        id: record.id,
        name: f["Supply Name"]?.trim() || "Item",
        price: itemPrice(f),
        quantityNeeded: num(f["Quantity Needed"]),
        quantitySourcedInKind: num(f["Quantity Sourced In-Kind"]),
      };
      const fundedCount = funded.get(record.id) ?? 0;
      return {
        ...supply,
        description: f.Description?.trim() || null,
        imageUrl: image(f.Image),
        funded: fundedCount,
        remaining: remainingFor(supply, fundedCount),
        supplyStatus: f.Status?.trim() || null,
        delivered: num(f["Quantity Delivered"]),
      };
    });
  return { items, donations: verified };
}

export async function getProjectSupplies(projectId: string): Promise<{ items: ProjectItem[]; donations: Donation[] }> {
  const [records, donations] = await Promise.all([listAllRecords<SupplyFields>("Supplies"), fetchAllDonations()]);
  return buildItems(projectId, records, donations);
}

const itemsNeeded = (items: ProjectItem[]) => items.reduce((sum, item) => sum + Math.max(0, item.quantityNeeded - item.quantitySourcedInKind), 0);
const itemsFunded = (items: ProjectItem[]) => items.reduce((sum, item) => sum + Math.min(item.funded, item.quantityNeeded), 0);
const goalFor = (items: ProjectItem[]) =>
  Math.round(items.reduce((sum, item) => sum + item.price * Math.max(0, item.quantityNeeded - item.quantitySourcedInKind), 0) * 100) / 100;

function stageFor(status: string | null, items: ProjectItem[]): FulfillmentStage {
  if (status === "Completed") return 3;
  if (items.some((item) => item.delivered > 0 || item.supplyStatus === "Delivered")) return 2;
  if (items.some((item) => item.supplyStatus === "Ordered")) return 1;
  return 0;
}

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
  const id = extractRecordIdFromSlug(slug);
  if (!id) return null;
  const record = await getRecord<ProjectFields>("Projects", id);
  if (!record) return null;
  const f = record.fields;
  const centerId = f["Linked Center"]?.[0];
  const activityIds = f["Linked Activities"] ?? [];
  const [center, { items, donations }, activityRecords] = await Promise.all([
    centerId ? getRecord<PartnerFields>("Partners", centerId) : Promise.resolve(null),
    getProjectSupplies(id),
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
  const nameById = new Map(items.map((item) => [item.id, item.name]));
  const status = f.Status?.trim() || null;
  const centerLocation = center?.fields.Location?.trim() || null;

  return {
    id,
    slug: buildProjectSlug(name, id),
    name,
    cardSummary: f.Summary?.trim() || null,
    photos: photosFrom(f.Thumbnail),
    summary: f["Project Summary"]?.trim() || null,
    description: f["Project Description"]?.trim() || null,
    imageUrl: image(f.Thumbnail),
    centerName: center?.fields.Name?.trim() || null,
    centerLocation,
    centerDescription: center?.fields.Description?.trim() || null,
    impactReport: f["Impact Report"]?.trim() || null,
    country: countryFromLocation(centerLocation),
    status,
    goal: goalFor(items),
    stage: stageFor(status, items),
    items,
    itemsNeeded: itemsNeeded(items),
    itemsFunded: itemsFunded(items),
    amountRaised: donations.reduce((sum, d) => sum + d.value, 0),
    supporterCount: donations.length,
    activities,
    supporters: donations.slice(0, 6).map((d) => ({
      amount: d.value,
      id: d.id,
      name: firstName(d.donorName),
      summary: [...parseItemLines(d.items)].map(([sid, q]) => `${q} × ${nameById.get(sid) ?? "item"}`).join(", ") || "a gift",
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
  itemsFunded: number;
  itemsNeeded: number;
  status: string | null;
  centerName: string | null;
  centerLocation: string | null;
  country: string | null;
  amountRaised: number;
  goal: number;
  stage: FulfillmentStage;
  /** Homepage card title: Card title, else the project name. */
  cardTitle: string;
  /** Homepage card text from the Summary field. */
  cardSummary: string | null;
};

/** Project statuses shown on the public site. Earlier pipeline stages, Paused and Cancelled stay private. */
export const PUBLIC_STATUSES = ["Confirmed", "Active", "Review", "Completed"];

type ProjectRecord = { id: string; createdTime: string; fields: ProjectFields };

/** Supplies, Donations and Partners, read once and shared by every card on a page. */
async function loadSharedData() {
  const [supplies, donations, partners] = await Promise.all([
    listAllRecords<SupplyFields>("Supplies"),
    fetchAllDonations(),
    listAllRecords<PartnerFields>("Partners"),
  ]);
  return { supplies, donations, partners: new Map(partners.map((p) => [p.id, p.fields])) };
}

function toSummary(record: ProjectRecord, data: Awaited<ReturnType<typeof loadSharedData>>): ProjectSummary {
  const { items, donations } = buildItems(record.id, data.supplies, data.donations);
  const name = record.fields["Project Name"]?.trim() || "Project";
  const center = data.partners.get(record.fields["Linked Center"]?.[0] ?? "");
  const centerLocation = center?.Location?.trim() || null;
  return {
    id: record.id,
    slug: buildProjectSlug(name, record.id),
    name,
    summary: record.fields["Project Summary"]?.trim() || null,
    imageUrl: image(record.fields.Thumbnail),
    itemsFunded: itemsFunded(items),
    itemsNeeded: itemsNeeded(items),
    status: record.fields.Status?.trim() || null,
    centerName: center?.Name?.trim() || null,
    centerLocation,
    country: countryFromLocation(centerLocation),
    amountRaised: donations.reduce((sum, d) => sum + d.value, 0),
    goal: goalFor(items),
    stage: stageFor(record.fields.Status?.trim() || null, items),
    cardTitle: record.fields["Card title"]?.trim() || name,
    cardSummary: record.fields.Summary?.trim() || null,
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
  records.sort(
    (a, b) =>
      Number(a.fields.Status === "Completed") - Number(b.fields.Status === "Completed") ||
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
