/**
 * Airtable helpers for fundraise volunteer donation tracking.
 * Field names match the live base exactly — do not rename.
 *
 * Donations columns currently in the base:
 *   Linked Person, Value, Donation Date, Comment, Donor Name,
 *   Status, Source, Slug, Id
 *
 * Frequency / Payment Method / Session ID are written when present; if Airtable
 * rejects them as unknown fields we fall back to appending them onto Comment
 * so no Givebutter metadata is lost. Add those three columns in Airtable to
 * store them as first-class fields.
 */

const AIRTABLE_API_URL = process.env.AIRTABLE_API_URL || "https://api.airtable.com/v0";

function getConfig() {
  const apiKey = process.env.AIRTABLE_API_KEY;
  const baseId = process.env.AIRTABLE_BASE_ID;
  if (!apiKey || !baseId) {
    throw new Error(
      "Missing AIRTABLE_API_KEY or AIRTABLE_BASE_ID environment variables"
    );
  }
  return { apiKey, baseId };
}

export function escapeFormulaString(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

type AirtableListResponse<TFields> = {
  records: Array<{
    id: string;
    createdTime: string;
    fields: TFields;
  }>;
  offset?: string;
};

export async function listAllRecords<TFields>(
  table: string,
  options?: { filterByFormula?: string }
): Promise<Array<{ id: string; createdTime: string; fields: TFields }>> {
  const { apiKey, baseId } = getConfig();
  const records: Array<{ id: string; createdTime: string; fields: TFields }> =
    [];
  let offset: string | undefined;

  do {
    const params = new URLSearchParams({ pageSize: "100" });
    if (offset) params.set("offset", offset);
    if (options?.filterByFormula) {
      params.set("filterByFormula", options.filterByFormula);
    }

    const url = `${AIRTABLE_API_URL}/${baseId}/${encodeURIComponent(table)}?${params}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Airtable ${table} list failed (${res.status}): ${body}`);
    }

    const data = (await res.json()) as AirtableListResponse<TFields>;
    for (const record of data.records ?? []) {
      records.push(record);
    }
    offset = data.offset;
  } while (offset);

  return records;
}

export async function createRecord<TFields extends object>(
  table: string,
  fields: TFields,
  options?: { typecast?: boolean }
): Promise<{ id: string; createdTime: string; fields: TFields }> {
  const { apiKey, baseId } = getConfig();
  const url = `${AIRTABLE_API_URL}/${baseId}/${encodeURIComponent(table)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields,
      typecast: options?.typecast ?? false,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Airtable ${table} create failed (${res.status}): ${body}`);
  }

  return (await res.json()) as {
    id: string;
    createdTime: string;
    fields: TFields;
  };
}

export async function getRecord<TFields>(
  table: string,
  id: string
): Promise<{ id: string; createdTime: string; fields: TFields } | null> {
  // Airtable record ids are "rec" + alphanumerics. Reject junk early so a
  // bogus slug doesn't 403 the whole log-donation request.
  if (!/^rec[a-zA-Z0-9]+$/.test(id)) return null;

  const { apiKey, baseId } = getConfig();
  const url = `${AIRTABLE_API_URL}/${baseId}/${encodeURIComponent(table)}/${id}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    const body = await res.text();
    // Invalid / unknown ids sometimes return 403 instead of 404.
    if (res.status === 403) {
      console.warn(`[airtable] ${table} get ${id} → ${res.status}: ${body}`);
      return null;
    }
    throw new Error(`Airtable ${table} get failed (${res.status}): ${body}`);
  }

  return (await res.json()) as {
    id: string;
    createdTime: string;
    fields: TFields;
  };
}

/** Slugify a name segment: lowercase, non-alphanumerics → hyphens. */
export function slugifySegment(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Volunteer fundraiser slug: {firstname}-{lastname}-{airtableRecordId}
 * e.g. kyra-ezikeuzor-recAbC123XYZ
 */
export function buildPersonSlug(
  firstName: string,
  lastName: string,
  recordId: string
): string {
  const namePart = [firstName, lastName]
    .map(slugifySegment)
    .filter(Boolean)
    .join("-");
  const id = recordId.trim();
  return namePart ? `${namePart}-${id}` : id;
}

/** Pull the trailing Airtable record id (rec…) out of a fundraiser slug. */
export function extractRecordIdFromSlug(slug: string): string | null {
  const match = slug.trim().match(/(rec[a-zA-Z0-9]+)$/i);
  return match?.[1] ?? null;
}

// ——— People ———

export interface PersonFields {
  Email?: string;
  "First Name"?: string;
  "Last Name"?: string;
  Status?: string;
}

export interface Person {
  id: string;
  createdTime: string;
  fields: PersonFields;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string | null;
  slug: string;
}

export function mapPersonRecord(record: {
  id: string;
  createdTime: string;
  fields: PersonFields;
}): Person | null {
  const firstName = record.fields["First Name"]?.trim() || "";
  const lastName = record.fields["Last Name"]?.trim() || "";
  const email = record.fields.Email?.trim() || null;
  if (!firstName && !lastName && !email) return null;

  const displayName =
    [firstName, lastName].filter(Boolean).join(" ") || email || "Volunteer";
  const slug = buildPersonSlug(firstName, lastName, record.id);

  return {
    id: record.id,
    createdTime: record.createdTime,
    fields: record.fields,
    firstName,
    lastName,
    displayName,
    email,
    slug,
  };
}

export async function getPersonById(id: string): Promise<Person | null> {
  const record = await getRecord<PersonFields>("People", id);
  if (!record) return null;
  return mapPersonRecord(record);
}

export async function getPersonBySlug(slug: string): Promise<Person | null> {
  const recordId = extractRecordIdFromSlug(slug);
  if (!recordId) return null;
  return getPersonById(recordId);
}

// ——— Donations ———

/**
 * Pending: the browser said a gift finished; not counted until Givebutter confirms.
 * Verified: Givebutter's signed webhook confirmed the payment. Counted.
 * Logged / Submitted: older browser-only records from before verification. Still counted.
 * Flagged: the volunteer link didn't match a Person.
 * Refunded: Givebutter reported a refund. Not counted.
 */
export type DonationStatus = "Logged" | "Flagged" | "Pending" | "Verified" | "Refunded";

/** Statuses that add to a volunteer's total and recent donations. */
export function countsTowardTotals(status: string | null | undefined): boolean {
  // "Submitted" and "Logged" are the statuses older records were saved with.
  return status === "Verified" || status === "Logged" || status === "Submitted";
}

export interface DonationFields {
  "Linked Person"?: string[];
  Value?: number;
  "Donation Date"?: string;
  Comment?: string;
  "Donor Name"?: string;
  Frequency?: string;
  "Payment Method"?: string;
  "Session ID"?: string;
  Status?: DonationStatus;
  Source?: string;
  Slug?: string;
  "Givebutter Transaction ID"?: string;
  /** Set when Givebutter reports a refund. The Status stays Verified. */
  "Refunded At"?: string;
  "Donor Email"?: string;
  Items?: string;
  "Linked Project"?: string[];
  /** Optional Team credit: the Team Projects row this gift was made through. */
  "Linked Team Project"?: string[];
}

const OPTIONAL_DONATION_FIELDS = [
  "Frequency",
  "Payment Method",
  "Session ID",
] as const;

function appendGivebutterMeta(
  comment: string | undefined,
  meta: {
    frequency?: string;
    paymentMethod?: string;
    sessionId?: string;
  }
): string | undefined {
  const lines = [
    meta.frequency ? `Frequency: ${meta.frequency}` : null,
    meta.paymentMethod ? `Payment Method: ${meta.paymentMethod}` : null,
    meta.sessionId ? `Session ID: ${meta.sessionId}` : null,
  ].filter(Boolean);

  if (lines.length === 0) return comment;

  const block = `[Givebutter meta]\n${lines.join("\n")}`;
  return comment?.trim() ? `${comment.trim()}\n\n${block}` : block;
}

export interface Donation {
  id: string;
  createdTime: string;
  value: number;
  donorName: string;
  donationDate: string;
  comment: string | null;
  status: string | null;
  slug: string | null;
  personId: string | null;
  donorEmail: string | null;
  transactionId: string | null;
  items: string | null;
  projectId: string | null;
  teamProjectId: string | null;
}

function mapDonationRecord(record: {
  id: string;
  createdTime: string;
  fields: DonationFields;
}): Donation {
  const value =
    typeof record.fields.Value === "number" && Number.isFinite(record.fields.Value)
      ? record.fields.Value
      : 0;
  const donorName = record.fields["Donor Name"]?.trim() || "Anonymous";
  const donationDate =
    record.fields["Donation Date"]?.trim() || record.createdTime;

  return {
    id: record.id,
    createdTime: record.createdTime,
    value,
    donorName,
    donationDate,
    comment: record.fields.Comment?.trim() || null,
    status: record.fields["Refunded At"] ? "Refunded" : record.fields.Status ?? null,
    slug: record.fields.Slug?.trim() || null,
    personId: record.fields["Linked Person"]?.[0] ?? null,
    donorEmail: record.fields["Donor Email"]?.trim().toLowerCase() || null,
    transactionId: record.fields["Givebutter Transaction ID"]?.trim() || null,
    items: record.fields.Items?.trim() || null,
    projectId: record.fields["Linked Project"]?.[0] ?? null,
    teamProjectId: record.fields["Linked Team Project"]?.[0] ?? null,
  };
}

export async function createDonation(options: {
  personId?: string | null;
  value: number;
  comment?: string;
  donorName?: string;
  frequency?: string;
  paymentMethod?: string;
  sessionId?: string;
  status: DonationStatus;
  slug: string;
  donationDate?: string;
  donorEmail?: string;
  transactionId?: string;
  source?: string;
  items?: string;
  projectId?: string;
  teamProjectId?: string;
}): Promise<{ id: string; fields: DonationFields }> {
  const fields: DonationFields = {
    Value: options.value,
    "Donation Date": options.donationDate ?? new Date().toISOString(),
    Status: options.status,
    Source: options.source ?? "Fundraise Page",
    Slug: options.slug,
  };
  if (options.donorEmail?.trim()) fields["Donor Email"] = options.donorEmail.trim().toLowerCase();
  if (options.transactionId?.trim()) fields["Givebutter Transaction ID"] = options.transactionId.trim();
  if (options.items?.trim()) fields.Items = options.items.trim();
  if (options.projectId) fields["Linked Project"] = [options.projectId];
  if (options.teamProjectId) fields["Linked Team Project"] = [options.teamProjectId];

  if (options.personId) {
    fields["Linked Person"] = [options.personId];
  }
  if (options.comment?.trim()) {
    fields.Comment = options.comment.trim();
  }
  if (options.donorName?.trim()) {
    fields["Donor Name"] = options.donorName.trim();
  }
  if (options.frequency?.trim()) {
    fields.Frequency = options.frequency.trim();
  }
  if (options.paymentMethod?.trim()) {
    fields["Payment Method"] = options.paymentMethod.trim();
  }
  if (options.sessionId?.trim()) {
    fields["Session ID"] = options.sessionId.trim();
  }

  try {
    // typecast: allow Status "Logged" / Source "Fundraise Page" select values
    const created = await createRecord("Donations", fields, { typecast: true });
    return { id: created.id, fields: created.fields };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/Unknown field name/i.test(message)) throw error;

    // Base is missing Frequency / Payment Method / Session ID — fold into Comment.
    console.warn(
      "[airtable] Donations missing optional Givebutter fields; storing in Comment:",
      message
    );

    const fallback: DonationFields = { ...fields };
    for (const key of OPTIONAL_DONATION_FIELDS) {
      delete fallback[key];
    }
    fallback.Comment = appendGivebutterMeta(fields.Comment, {
      frequency: options.frequency,
      paymentMethod: options.paymentMethod,
      sessionId: options.sessionId,
    });

    const created = await createRecord("Donations", fallback, {
      typecast: true,
    });
    return { id: created.id, fields: created.fields };
  }
}


export async function updateRecord<TFields extends object>(table: string, id: string, fields: TFields) {
  const { apiKey, baseId } = getConfig();
  const res = await fetch(`${AIRTABLE_API_URL}/${baseId}/${encodeURIComponent(table)}/${id}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ fields, typecast: true }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Airtable ${table} update failed (${res.status}): ${await res.text()}`);
}

/** Every Donation, newest first. The table is small; reads stay simple. */
export async function fetchAllDonations(): Promise<Donation[]> {
  const records = await listAllRecords<DonationFields>("Donations");
  return records
    .map(mapDonationRecord)
    .sort((a, b) => new Date(b.donationDate).getTime() - new Date(a.donationDate).getTime());
}

/**
 * Upload a small file straight into an attachment field on a record.
 * Airtable's content API takes base64 files up to 5 MB.
 */
export async function uploadAttachment(recordId: string, field: string, file: { contentType: string; base64: string; filename: string }) {
  const { apiKey, baseId } = getConfig();
  const res = await fetch(`https://content.airtable.com/v0/${baseId}/${recordId}/${encodeURIComponent(field)}/uploadAttachment`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ contentType: file.contentType, file: file.base64, filename: file.filename }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Airtable upload failed (${res.status}): ${await res.text()}`);
}
