import Image from "next/image";
import { SITE } from "@/lib/data";

/** The Volunteer and Chapter cards. Used on the home page and the Our Programs page. Styles live in app/home.css. */
export function ProgramCards() {
  return (
    <div className="home-programs">
      {SITE.programCards.map((card) => (
        <a key={card.title} href={card.href} target="_blank" rel="noopener noreferrer" className="home-program">
          <div className="home-program-img">
            <Image src={card.image} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: "cover" }} />
          </div>
          <h3 className="home-program-title">{card.title}</h3>
          <p className="home-program-body">{card.body}</p>
          <span className="home-program-cta">{card.cta} →</span>
        </a>
      ))}
    </div>
  );
}
