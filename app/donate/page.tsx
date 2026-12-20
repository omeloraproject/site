import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses, typography } from "@omelora/sunrise";
import { PageHero } from "@/components/page-hero";
import { SITE } from "@/lib/data";
import "../site-pages.css";

export const metadata: Metadata = {
  alternates: { canonical: "/donate" },
  title: "Donate | Omelora",
  description: "Fund school supplies, computer labs and mini libraries for the learning centers Omelora partners with.",
};

export default function DonatePage() {
  return (
    <>
      <PageHero title="Donate" lead="Your gift puts learning resources in the hands of young people who need them most." />

      <section className="sp-section">
        <div className="sp-wrap">
          <div className="sp-cards">
            <div className="sp-card">
              <h3 className={typography.cardTitle}>Where your money goes</h3>
              <p>
                Your gift helps Omelora buy and deliver the learning resources our partner centers ask for, from school supplies to
                computer labs and mini libraries.
              </p>
            </div>
            <div className="sp-card">
              <h3 className={typography.cardTitle}>We fund items, not cash</h3>
              <p>
                Centers tell us exactly what they need. We source what we can through partners and use donations to buy and ship
                the rest, from school supplies to computer labs.
              </p>
            </div>
            <div className="sp-card">
              <h3 className={typography.cardTitle}>Give items directly</h3>
              <p>Prefer to pick what you give? Choose a project and donate the specific items it needs. Omelora buys and delivers them.</p>
              <Link href="/projects" className="sp-link">Browse projects →</Link>
            </div>
          </div>
          <div className="sp-actions">
            <a href={SITE.hero.donateLink} className={buttonClasses({ variant: "primary", size: "lg" })} target="_blank" rel="noopener noreferrer">Donate now</a>
          </div>
        </div>
      </section>
    </>
  );
}
