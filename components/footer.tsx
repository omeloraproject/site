import Link from "next/link";
import { Logo } from "@omelora/sunrise/logo";
import { SITE } from "@/lib/data";
import { BRIDGE_URL } from "@/lib/fundraise";
import { NONPROFIT_LINE } from "@/lib/sponsor";
import { SocialIcon } from "@/components/social-icons";
import "./site-footer.css";

const COLUMNS = [
  { title: "Get involved", links: [
    { label: "Fundraise with your club", href: "/clubs" },
    { label: "Volunteer", href: "/volunteer" },
    { label: "Activities", href: "/activities" },
    { label: "Donate", href: SITE.hero.donateLink },
  ] },
  { title: "About", links: [
    { label: "Why We Exist", href: "/about" },
    { label: "Our Leadership", href: "/team" },
    { label: "Projects", href: "/projects" },
    { label: "Clubs and teams", href: "/teams" },
    { label: "For advisors and parents", href: "/advisors" },
    { label: "Fiscal sponsorship", href: "/fiscal-sponsorship" },
    { label: "Handbook", href: "/handbook" },
  ] },
  { title: "Bridge", links: [
    { label: "What is Bridge?", href: "/bridge" },
    { label: "Club login", href: `${BRIDGE_URL}/clubs` },
    { label: "Volunteer login", href: `${BRIDGE_URL}/dashboard` },
  ] },
];

export default function SiteFooter() {
  // The email is written out below, so the icon row shows the social accounts only.
  const social = SITE.social.filter((s) => s.icon !== "email");
  return (
    <footer className="om-footer">
      <div className="om-footer-top">
        <div className="om-footer-brand">
          <Logo href="/" />
          <p>Young people working together so everyone can learn.</p>
          <a href="mailto:contact@omelora.org">contact@omelora.org</a>
          <ul className="om-footer-social" aria-label="Omelora on social media">
            {social.map((s) => (
              <li key={s.platform}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Omelora on ${s.platform}`}>
                  <SocialIcon icon={s.icon} size={20} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav className="om-footer-links" aria-label="Footer">
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <h2>{c.title}</h2>
              <ul>{c.links.map((l) => <li key={l.label}><Link href={l.href}>{l.label}</Link></li>)}</ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="om-footer-legal">
        <p>{NONPROFIT_LINE}</p>
        <small>© {new Date().getFullYear()} Omelora · <Link href="/privacy">Privacy and cookies</Link></small>
      </div>
    </footer>
  );
}
