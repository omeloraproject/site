import { OmeloraNavbar } from "@omelora/sunrise/navbar";
import { SITE } from "@/lib/data";

/** Sunrise's navbar, on every page. Change its links in the sunrise repo. */
export default function SiteNav() {
  return <OmeloraNavbar origin="https://www.omelora.org" cta={{ label: SITE.hero.donateLabel, href: SITE.hero.donateLink }} />;
}
