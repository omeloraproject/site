import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses, typography } from "@omelora/sunrise";
import { PageHero } from "@/components/page-hero";
import { SITE } from "@/lib/data";
import { NONPROFIT_LINE } from "@/lib/sponsor";
import { TRUST } from "@/lib/trust";
import "../site-pages.css";

export const metadata: Metadata = {
  alternates: { canonical: "/donate" },
  title: "Donate | Omelora",
  description: "Fund school supplies, computer labs and mini libraries for the learning centers Omelora partners with.",
};

export default function DonatePage() {
  return (
    <main>
      <PageHero title="Donate" lead="Your gift puts learning resources in the hands of young people who need them most." />

      <section className="sp-section">
        <div className="sp-wrap">
          <div className="sp-cards is-pair">
            <div className="sp-card">
              <h3 className={typography.cardTitle}>Where your money goes</h3>
              <p>
                Your gift helps Omelora buy and deliver the learning resources our partner centers ask for, from school supplies to
                computer labs and mini libraries.
              </p>
            </div>
            <div className="sp-card">
              <h3 className={typography.cardTitle}>What it pays for</h3>
              <p>
                Centers tell us exactly what they need. We buy and ship things like school supplies and computers. We&apos;ve also sent money to a center for holiday
                support, classroom upkeep and meals.
              </p>
            </div>
            <div className="sp-card">
              <h3 className={typography.cardTitle}>Who receives it</h3>
              <p>{NONPROFIT_LINE} You&apos;ll pay on Givebutter and get a receipt by email. Anyone can see <a className="sp-mail" href={TRUST.publicLedgerUrl ?? "/fiscal-sponsorship"}>what we spend</a>. <Link className="sp-mail" href="/fiscal-sponsorship">How our money works</Link></p>
            </div>
            <div className="sp-card">
              <h3 className={typography.cardTitle}>If something goes wrong</h3>
              <p>
                Gave twice, or the wrong amount? Write to <a className="sp-mail" href="mailto:contact@omelora.org">contact@omelora.org</a> with
                the email on your receipt and we&apos;ll sort it out.
              </p>
            </div>
          </div>
          <div className="sp-actions is-centered">
            <a href={SITE.hero.donateLink} className={buttonClasses({ variant: "primary" })} target="_blank" rel="noopener noreferrer">Donate now</a>
          </div>
        </div>
      </section>
    </main>
  );
}
