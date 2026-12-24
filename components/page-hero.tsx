import { PublicPageHeader } from "@omelora/sunrise";

/** The top of the Volunteer and Donate pages. The same header as every other public page. */
export function PageHero({ title, lead }: { title: string; lead?: string }) {
  return <PublicPageHeader title={title} description={lead} />;
}
