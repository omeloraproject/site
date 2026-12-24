import { listAllRecords } from "@/lib/airtable";

/*
 * Airtable attachment links stop working after about two hours, but pages are cached and can outlive them.
 * Pages use /api/photos/… addresses instead, which never expire and look up a fresh link when needed.
 */

type PhotoAttachment = { id?: string; url: string; thumbnails?: { large?: { url: string } } };
export type PhotoKind = "project" | "team";

const thumb = (a: PhotoAttachment) => a.thumbnails?.large?.url || a.url;

/** A lasting address for a record's first photo. Null when it has none. */
export function photoUrl(kind: PhotoKind, recordId: string, attachments?: PhotoAttachment[]): string | null {
  const first = attachments?.[0];
  if (!first?.url) return null;
  // The attachment id changes when the photo does, so a new photo gets a new address.
  return first.id ? `/api/photos/${kind}/${recordId}/${first.id}` : thumb(first);
}

type Links = Map<string, { photo: string; url: string }>;
type Lookup = { at: number; links: Promise<Links> };

const FRESH_MS = 60 * 60 * 1000;
const RECHECK_MS = 60 * 1000;
// One read covers every photo on a page, which keeps us under Airtable's rate limit.
const lookups = new Map<PhotoKind, Lookup>();

function lookUp(kind: PhotoKind, table: string, field: string, formula: string, maxAge: number): Lookup {
  const known = lookups.get(kind);
  if (known && Date.now() - known.at < maxAge) return known;
  const links = listAllRecords<Record<string, PhotoAttachment[] | undefined>>(table, { filterByFormula: formula }).then(
    (records): Links => new Map(records.flatMap((r) => {
      const first = r.fields[field]?.[0];
      return first?.id ? [[r.id, { photo: first.id, url: thumb(first) }] as const] : [];
    })),
  );
  const lookup = { at: Date.now(), links };
  lookups.set(kind, lookup);
  // Don't remember a failed read.
  links.catch(() => { if (lookups.get(kind) === lookup) lookups.delete(kind); });
  return lookup;
}

/** The working Airtable link for a public photo. `formula` must only match public records. */
export async function findPhoto(kind: PhotoKind, source: { table: string; field: string; formula: string }, recordId: string, photoId: string) {
  const read = async (maxAge: number) => (await lookUp(kind, source.table, source.field, source.formula, maxAge).links).get(recordId);
  let found = await read(FRESH_MS);
  // Not the photo we know about, so it may have just changed.
  if (found?.photo !== photoId) found = await read(RECHECK_MS);
  return found ? { url: found.url, current: found.photo === photoId } : null;
}
