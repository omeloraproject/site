import { PublicPageHeader } from "@omelora/sunrise";
import type { Metadata } from "next";
import Link from "next/link";
import { SPONSOR, SPONSOR_RECORD_URL, SPONSOR_URL } from "@/lib/sponsor";
import { TRUST } from "@/lib/trust";
import "../story.css";

export const metadata: Metadata = {
  alternates: { canonical: "/fiscal-sponsorship" },
  title: "Fiscal sponsorship | Omelora",
  description: `Omelora is a fiscally sponsored project of ${SPONSOR.name} (${SPONSOR.knownAs}), EIN ${SPONSOR.ein}. See what that means and how a payment gets to a project.`,
};

const mail = <a href="mailto:contact@omelora.org">contact@omelora.org</a>;

export default function FiscalSponsorshipPage() {
  const { publicLedgerUrl, sponsorListingUrl, sponsorFee, documents } = TRUST;
  return (
    <main className="st">
      <PublicPageHeader title="Fiscal sponsorship" description="The nonprofit behind Omelora, and how a payment gets to a project." />
      <div className="st-doc">
        <dl className="st-facts">
          <div><dt>Project</dt><dd>Omelora</dd></div>
          <div><dt>Legal nonprofit</dt><dd>{SPONSOR.name}, known as {SPONSOR.knownAs}</dd></div>
          <div><dt>Tax status</dt><dd>501(c)(3) public charity</dd></div>
          <div><dt>EIN</dt><dd>{SPONSOR.ein}. <a href={SPONSOR_RECORD_URL}>Look it up on ProPublica</a></dd></div>
          {sponsorListingUrl ? <div><dt>Hack Club&apos;s page for us</dt><dd><a href={sponsorListingUrl}>Omelora on Hack Club</a></dd></div> : null}
          {publicLedgerUrl ? <div><dt>Our books</dt><dd><a href={publicLedgerUrl}>Every payment in and out</a>, on Hack Club&apos;s site</dd></div> : null}
          <div><dt>Payments</dt><dd>Online, through Givebutter</dd></div>
        </dl>

        <section>
          <h2>What it means</h2>
          <p>Omelora isn&apos;t its own nonprofit. We&apos;re a project of one. {SPONSOR.name} is legally responsible for our money, and we work under its tax status. Our agreement with it was signed in 2024, and you can find us in <a href="https://hackclub.com/fiscal-sponsorship/directory">Hack Club&apos;s directory</a>. This is called fiscal sponsorship, and it lets a student project raise money properly without starting a nonprofit from scratch.</p>
          <p>Hack Club keeps the books, files the taxes, and checks that spending fits our mission. Omelora&apos;s team runs the projects and works with the learning centers and clubs.</p>
          <p>You can read <a href={SPONSOR_URL}>how Hack Club explains it</a>, or see <a href="https://the.hackfoundation.org/">its audits and tax filings</a>.</p>
        </section>

        <section id="money">
          <h2>How the money moves</h2>
          <ol className="st-steps">
            <li><div><strong>Someone pays on Givebutter</strong><p>They pay on a fundraiser&apos;s page or our donation page. Givebutter uses Stripe to handle the card, and we never store card numbers.</p></div></li>
            <li><div><strong>They get a receipt by email</strong><p>Givebutter sends it automatically. On a card statement, the payment usually starts with &ldquo;GB*&rdquo;, for Givebutter.</p></div></li>
            <li><div><strong>It goes to Omelora&apos;s account at Hack Club</strong><p>It never passes through a student, a club or a school.</p></div></li>
            <li><div><strong>It goes to what the center asked for</strong><p>We buy things like supplies and computers and get them there. We&apos;ve also sent money to a center for holiday support, classroom upkeep and meals.{publicLedgerUrl ? <> You can see <a href={publicLedgerUrl}>every transaction</a>.</> : null}</p></div></li>
          </ol>
        </section>

        <section>
          <h2>Fees</h2>
          <p>Givebutter&apos;s card fee is 2.9% plus 30 cents, about 53 cents on an $8 ticket. It either comes out of the payment or is covered by the optional tips people leave Givebutter. You can change that tip to zero when you pay.</p>
          <p>{sponsorFee ?? "Hack Club's standard fee is 7% of what a project raises. It covers the bookkeeping, tax filings and yearly audits."}</p>
          <p>Clubs and schools never get a bill from us.</p>
        </section>

        <section>
          <h2>Receipts and taxes</h2>
          <p>A gift is usually tax-deductible. If you get something back, like a ticket or flowers, usually only the part you paid above its value is. Keep your receipt, and ask a tax professional if you&apos;re not sure.</p>
        </section>

        <section id="documents">
          <h2>Need paperwork?</h2>
          <p>Schools, clubs and employers that match gifts often ask for an EIN. Ours is <span style={{ whiteSpace: "nowrap" }}>{SPONSOR.ein}</span>, under the name {SPONSOR.name}.</p>
          {documents.length ? <ul>{documents.map((d) => <li key={d.href}><a href={d.href}>{d.label}</a></li>)}</ul> : null}
          <p>If yours needs {documents.length ? "something else" : "a document"}, write to {mail} and tell us what it&apos;s for.</p>
        </section>

        <section>
          <h2>Keep reading</h2>
          <p><Link href="/advisors">For advisors and parents</Link>, <Link href="/clubs">fundraise with your club</Link>, or <Link href="/projects">see our projects</Link>.</p>
        </section>
      </div>
    </main>
  );
}
