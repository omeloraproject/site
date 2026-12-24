import "./partner-logos.css";

/** Partner logos, served through our own site and shown in black. Entries without src show the name as text. */
const LOGOS: { name: string; src?: string }[] = [
  { name: "UNICEF USA", src: "/api/logos/unicef" },
  { name: "Labdoo.org" },
  { name: "International Book Project", src: "/api/logos/international-book-project" },
  { name: "Fort Bend County Libraries", src: "/api/logos/fort-bend-libraries" },
  { name: "Hack Foundation" },
  { name: "Kiwanis International", src: "/imgs/kiwanis.png" },
];

export function PartnerLogos() {
  return (
    <div className="oh-logos">
    <p id="partners-label">Groups we work with</p>
    <ul aria-labelledby="partners-label">
      {LOGOS.map((l) => (
        <li key={l.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {l.src ? <img src={l.src} alt={l.name} loading="lazy" decoding="async" /> : <span>{l.name}</span>}
        </li>
      ))}
    </ul>
    </div>
  );
}
