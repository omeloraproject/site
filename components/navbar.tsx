import { OmeloraNavbar } from "@/components/omelora-navbar";
import { SITE } from "@/lib/data";
import "./site-navbar.css";

export default function SiteNav() {
  return <OmeloraNavbar origin="https://omelora.org" showSocials signIn={{ label: "Log in to Bridge", href: "https://bridge.omelora.org" }} items={[
    { label: "About", items: [
      { label: "Why We Exist", href: "/about" },
      { label: "Leadership", href: "/team" },
    ] },
    { label: "Activities", href: "/activities" },
    { label: "Projects", href: "/projects" },
    { label: "Teams", href: "/teams" },
    { label: "Volunteer", href: "/volunteer" },
  ]} cta={{ label: SITE.hero.donateLabel, href: SITE.hero.donateLink }} />;
}
