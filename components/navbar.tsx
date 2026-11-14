import { OmeloraNavbar } from "@/components/omelora-navbar";
import { SITE } from "@/lib/data";
import "./site-navbar.css";

export default function SiteNav() {
  return <OmeloraNavbar origin="https://omelora.org" showSocials={false} signIn={{ label: "Log in to Bridge", href: "https://bridge.omelora.org" }} items={[
    { label: "About", items: [
      { label: "Why we exist", href: "/why-us" },
      { label: "Our story", href: "/about" },
    ] },
    { label: "Leadership", href: "/team" },
    { label: "Projects", href: "/projects" },
    { label: "Teams", href: "/teams" },
    { label: "Volunteer", items: [
      { label: "Activities Board", href: "https://activities.omelora.org" },
      { label: "Programs", href: "/programs" },
    ] },
  ]} cta={{ label: SITE.hero.donateLabel, href: SITE.hero.donateLink }} />;
}
