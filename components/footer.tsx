import Link from "next/link";
import { SITE } from "@/lib/data";
import { SocialIcon } from "@/components/social-icons";
import "./site-footer.css";

export default function SiteFooter() {
  // Email is already the Contact link, so the icon row shows the social accounts only.
  const social = SITE.social.filter((s) => s.icon !== "email");
  return <footer className="om-footer"><div>
    <nav aria-label="Footer"><Link href="/projects">Projects</Link><Link href="/teams">Clubs & teams</Link><Link href="/why-us">Our story</Link><a href="mailto:contact@omelora.org">Contact ↗</a></nav>
    <ul className="om-footer-social" aria-label="Omelora on social media">
      {social.map((s) => (
        <li key={s.platform}>
          <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Omelora on ${s.platform}`}>
            <SocialIcon icon={s.icon} size={20} />
          </a>
        </li>
      ))}
    </ul>
    <small>© {new Date().getFullYear()} Omelora</small>
  </div></footer>;
}
