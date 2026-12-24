import { PublicPageHeader } from "@omelora/sunrise";
import type { Metadata } from "next";
import Link from "next/link";
import { PrintPage } from "@/components/print-page";
import { SPONSOR } from "@/lib/sponsor";
import { TRUST } from "@/lib/trust";
import "../story.css";

export const metadata: Metadata = {
  alternates: { canonical: "/advisors" },
  title: "For advisors and parents | Omelora",
  description: "Who runs Omelora, where the money goes, what it costs, and what we ask of a school.",
};

const mail = <a href="mailto:contact@omelora.org">contact@omelora.org</a>;

export default function AdvisorsPage() {
  const { responsibleAdult: adult, publicLedgerUrl, sponsorListingUrl, sponsorFee } = TRUST;
  return (
    <main className="st">
      <PublicPageHeader title="For advisors and parents" description="How a student fundraiser with Omelora works, and who looks after the money." />
      <div className="st-doc">
        <dl className="st-facts">
          <div><dt>Who we are</dt><dd>A student-run project that gets supplies, books and computers to learning centers.</dd></div>
          <div><dt>Legal nonprofit</dt><dd>{SPONSOR.name}, known as {SPONSOR.knownAs}. It&apos;s a 501(c)(3), EIN {SPONSOR.ein}.{sponsorListingUrl ? <> See <a href={sponsorListingUrl}>its page for Omelora</a>.</> : null}</dd></div>
          <div><dt>How people pay</dt><dd>Online by card, through Givebutter. No cash or checks.</dd></div>
          <div><dt>What students handle</dt><dd>The planning and the event. Never the money.</dd></div>
          {adult ? <div><dt>Adult contact</dt><dd>{adult.profileUrl ? <a href={adult.profileUrl}>{adult.name}</a> : adult.name}{adult.role ? `, ${adult.role}` : ""}. <a href={`mailto:${adult.email}`}>{adult.email}</a></dd></div> : null}
          <div><dt>UNICEF</dt><dd>Omelora isn&apos;t part of UNICEF. We work with UNICEF clubs at schools, so you&apos;ll see its logo on our homepage and its signs in our photos.</dd></div>
          <div><dt>Questions</dt><dd>{mail}</dd></div>
        </dl>

        <section>
          <h2>The money</h2>
          <h3>Who holds it?</h3>
          <p>Omelora is a fiscally sponsored project. That means an established nonprofit, {SPONSOR.name}, is legally responsible for our money and we work under its tax status. Payments go to Omelora, never to a student or a club account. <Link href="/fiscal-sponsorship">See each step, and our EIN</Link>.{publicLedgerUrl ? <> Anyone can see <a href={publicLedgerUrl}>every payment in and out</a> on Hack Club&apos;s site.</> : null}</p>
          <h3>What does it cost?</h3>
          <p>Nothing for the club or the school. Givebutter charges 2.9% plus 30 cents for cards, about 53 cents on an $8 ticket. It either comes out of the payment or is covered by optional tips.{sponsorFee ? ` ${sponsorFee}` : ""} Club leaders and their advisor can sign in to see what came in, the fees, and what&apos;s left for the project.</p>
          <h3>Do people get a receipt?</h3>
          <p>Yes, by email, every time. A gift is usually tax-deductible. When someone gets something back, like a ticket or flowers, usually only the part above its value is.</p>
          <h3>What about refunds?</h3>
          <p>We handle them, so students don&apos;t have to. If a fundraiser is cancelled, everyone who paid gets their money back. Each page also says what happens if someone can&apos;t make it.</p>
        </section>

        <section>
          <h2>What we check</h2>
          <ul>
            <li>We look at every new club before it can start.</li>
            <li>We read every fundraiser page before it goes live.</li>
            <li>A high school club can&apos;t go live until its advisor approves it.</li>
            <li>College clubs confirm that their school allows online payments.</li>
            <li>We don&apos;t offer high schools fundraisers that are only for adults.</li>
            <li>Nobody may collect money in a personal Venmo, Cash App, Zelle or PayPal account.</li>
          </ul>
        </section>

        <section>
          <h2>What we ask of an advisor</h2>
          <p>High school clubs need an advisor. College clubs run things themselves. They can add one if they like.</p>
          <p>We ask you for a yes or a no. When a club names you, we email you. Sign in with that same email to see what the club is planning, then approve it or stop it.</p>
          <p>At a high school, you also approve each fundraiser before it goes live, unless the club tells us you don&apos;t need to. You can turn that on or off yourself. Either way, we email you each time the club sends us one.</p>
          <p>You can stop the club any time. That pauses its open pages, so nobody can pay, until you say yes again. You can also see what the club has raised and what was taken out in fees.</p>
        </section>

        <section>
          <h2>Safety and events</h2>
          <p>Your club runs its own event, so your school&apos;s rules for supervision, permission slips, food and insurance apply. Omelora checks the plan and the page first. If your school needs something in writing first, write to {mail}.</p>
          <p>Need this page on paper for your principal? <PrintPage /></p>
          <p>A club can add a photo to its page. We ask that everyone in it is okay with that, and for students under 18, that a parent or guardian is too. If a photo needs to come down, write to us and we&apos;ll remove it.</p>
        </section>

        <section>
          <h2>What we&apos;ve delivered</h2>
          <p>The project pages show pictures from the centers. You can see <Link href={`/projects/rectGEGtmhox34xT4#delivery`}>children in Nsukka, Nigeria, with their books</Link> and <Link href="/projects/computer-lab#delivery">the first 30 laptops</Link>. If something is still on its way, its page says so.</p>
          <p>The volunteer, state and country numbers on our homepage come from our own volunteer records, counted in December 2026.</p>
        </section>

        <section>
          <h2>Students and privacy</h2>
          <p>We ask club leaders for their name, email, role, school and city. We don&apos;t ask for a phone number, a birthday or a home address to register a club. <Link href="/privacy">Read our privacy page</Link>.</p>
          <p>There&apos;s an Instagram group chat for club leaders. It&apos;s optional, and a club that skips it misses nothing it needs. Anything important comes by email.</p>
        </section>

        <section>
          <h2>Want to talk first?</h2>
          <p>Write to {mail} before your club commits to anything. You can also see <Link href="/projects">our projects</Link> and <Link href="/team">who runs Omelora</Link>.</p>
        </section>
      </div>
    </main>
  );
}
