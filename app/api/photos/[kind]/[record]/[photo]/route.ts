import { findPhoto, type PhotoKind } from "@/lib/photos";
import { PUBLIC_STATUSES } from "@/lib/projects";

/** Only photos already shown on the public site. */
const SOURCES: Record<PhotoKind, { table: string; field: string; formula: string }> = {
  project: { table: "Projects", field: "Thumbnail", formula: `OR(${PUBLIC_STATUSES.map((s) => `{Status}='${s}'`).join(",")})` },
  team: { table: "Teams", field: "Logo", formula: "{Status}='Approved'" },
};

const missing = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

/** GET /api/photos/project/rec…/att…  Sends an Airtable photo from an address that doesn't expire. */
export async function GET(_request: Request, { params }: { params: Promise<{ kind: string; record: string; photo: string }> }) {
  const { kind, record, photo } = await params;
  if ((kind !== "project" && kind !== "team") || !/^rec[a-zA-Z0-9]+$/.test(record) || !/^att[a-zA-Z0-9]+$/.test(photo)) return missing(404);

  try {
    const found = await findPhoto(kind, SOURCES[kind], record, photo);
    if (!found) return missing(404);

    const image = await fetch(found.url, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    const type = image.headers.get("content-type") ?? "";
    if (!image.ok || !type.startsWith("image/")) return missing(502);

    return new Response(image.body, {
      headers: {
        "Content-Type": type,
        // An SVG opened on its own could run scripts, so it downloads instead. It still shows in <img>.
        ...(type.startsWith("image/svg") ? { "Content-Disposition": "attachment" } : {}),
        "Cache-Control": found.current ? "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800" : "public, max-age=60",
      },
    });
  } catch (error) {
    console.error("[photos]", error instanceof Error ? error.message : error);
    return missing(502);
  }
}
