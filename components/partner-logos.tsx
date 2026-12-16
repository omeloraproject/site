import "./partner-logos.css";

/** Partner logos, loaded from each partner's own site and shown in black. Entries without src show the name as text. */
const LOGOS: { name: string; src?: string }[] = [
  { name: "UNICEF USA", src: "https://www.unicefusa.org/themes/_custom/sd/logo-print.svg" },
  { name: "Labdoo.org" },
  { name: "International Book Project", src: "https://intlbookproject.org/wp-content/uploads/2013/12/logo1-e1558107709531.png" },
  { name: "Fort Bend County Libraries", src: "https://www.fortbendlibraries.gov/themes/custom/website_theme/logo.svg" },
  { name: "Hack Foundation" },
  { name: "Kiwanis International", src: "/imgs/kiwanis.png" },
];

export function PartnerLogos() {
  return (
    <ul className="oh-logos" aria-label="Partners">
      {LOGOS.map((l) => (
        <li key={l.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {l.src ? <img src={l.src} alt={l.name} loading="lazy" decoding="async" /> : <span>{l.name}</span>}
        </li>
      ))}
    </ul>
  );
}
