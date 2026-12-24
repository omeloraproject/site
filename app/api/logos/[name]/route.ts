/**
 * Partner logos, passed along from each partner's own site.
 * Going through ours means a visitor's browser never talks to theirs, so they can't set cookies on our visitors.
 */
const LOGOS: Record<string, string> = {
  unicef: "https://www.unicefusa.org/themes/_custom/sd/logo-print.svg",
  "international-book-project": "https://intlbookproject.org/wp-content/uploads/2013/12/logo1-e1558107709531.png",
  "fort-bend-libraries": "https://www.fortbendlibraries.gov/themes/custom/website_theme/logo.svg",
};

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const url = Object.hasOwn(LOGOS, name) ? LOGOS[name] : null;
  if (!url) return new Response("Not found", { status: 404 });
  const res = await fetch(url, { next: { revalidate: 604800 } }).catch(() => null);
  const type = res?.headers.get("content-type") ?? "";
  if (!res?.ok || !type.startsWith("image/")) return new Response("Not available", { status: 502 });
  return new Response(await res.arrayBuffer(), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
      // Someone else's SVG: fine as a picture, never as a page that can run scripts.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
