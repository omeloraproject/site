import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { buttonClasses, Lead, Row, Rows } from "@omelora/sunrise";
import { BRIDGE_URL, registerUrl } from "@/lib/fundraise";
import { getPublicProjects } from "@/lib/projects";
import "../story.css";

export const metadata: Metadata = {
  alternates: { canonical: "/clubs" },
  title: "Fundraise with your club | Omelora",
  description: "Pick a project, choose a fundraiser, and get a page, checkout and posters for it.",
};

const projectsData = unstable_cache(getPublicProjects, ["clubs-public-projects-v3"], { revalidate: 300 });

const PHOTOS = [
  { src: "/imgs/unicef-fundraiser-1.png", alt: "Three Columbia UNICEF members at their fall fundraiser table", at: "50% 60%" },
  { src: "/imgs/how-equip.jpg", alt: "Volunteers sorting supplies at a drive in Houston", at: "50% 40%" },
  { src: "/imgs/unicef-fundraiser-2.png", alt: "Four Columbia UNICEF members at their Valentine's Day fundraiser table", at: "50% 55%" },
];
const STEPS = [
  { title: "Register your club", text: "It takes about two minutes, and you only do it once. New clubs hear back from us before they start." },
  { title: "Pick a fundraiser", text: "Tell us about your school and how much time you have. We'll suggest ideas that fit." },
  { title: "Get your page", text: "Add the details in Bridge, our planning site. We check it, then you get a page with checkout, posters and captions." },
  { title: "See where it goes", text: "Watch what comes in, and hear from us when it reaches the center." },
];
const KINDS = [
  { title: "Events with tickets", text: "Movie nights, game tournaments, skating, theater trips" },
  { title: "Things people order ahead", text: "Flowers, candy, drinks, baked goods" },
  { title: "Asking for gifts", text: "A page to send to friends and family, or a drive with a QR code" },
];
const QUESTIONS: [string, React.ReactNode][] = [
  ["Can we collect cash?", "No. People pay online, on your page, and the money goes to Omelora for your project. Nobody in your club has to hold cash, chase checks or send us a transfer, and everyone who pays gets a receipt."],
  ["What if our school doesn't allow phones?", "Lots of fundraisers still work. People can order or buy tickets at home before the day, and you check names off a list. We'll leave out ideas that need phones."],
  ["What if our school doesn't allow online payments?", "Then this one isn't the right fit yet, and that's okay. If your advisor would like to know how it works before deciding, write to us and we'll help."],
  ["Who pays for things like a venue?", "Ask us before you book anything. If we approve a cost, we pay for it ourselves, so nobody in your club has to."],
  ["Are there fees?", <>Your club never gets a bill. Givebutter, our checkout, charges 2.9% plus 30 cents for cards, about 53 cents on an $8 ticket. It either comes out of the payment or is covered by optional tips, and you&apos;ll see the exact amount in Bridge. <Link href="/fiscal-sponsorship">All the fees</Link></>],
  ["Who gets the money?", <>Omelora, for your project. We&apos;re a fiscally sponsored project of The Hack Foundation (Hack Club), a 501(c)(3) nonprofit. <Link href="/fiscal-sponsorship">See how the money moves, and our EIN</Link>.</>],
  ["What is Bridge?", <>It&apos;s our own site, where your club plans its fundraiser and sees what it raised. <Link href="/bridge">More about Bridge</Link></>],
  ["Do we need an advisor?", "High school clubs do. Their advisor approves the club before anything goes live, and can approve each fundraiser too. College clubs run things themselves."],
  ["Are high schools welcome?", <>Yes, with an advisor and your school&apos;s okay. We don&apos;t offer high schools fundraisers that are only for adults. Your advisor can read <Link href="/advisors">how it all works</Link> first.</>],
  ["We did a fundraiser with you before. Do we register again?", <>No. <a href={`${BRIDGE_URL}/signin`}>Sign in</a> with the email you used, and join the new project from your club&apos;s page.</>],
  ["I'm not in a club. Can I still help?", <>Yes. You can <Link href="/volunteer">volunteer</Link> or <Link href="/donate">donate</Link>.</>],
];

export default async function ClubsPage() {
  const open = (await projectsData().catch(() => [])).filter((p) => p.signUpOpen);
  const register = registerUrl(open.length === 1 ? open[0].slug : undefined);
  return (
    <main className="st is-narrow">
      <header className="st-hero sr-content-container">
        <div className="st-hero-copy">
          <h1 className="sr-headline">Fundraise with your club</h1>
          <Lead>Your club picks the fun part. We take care of the page, the payments and the posters, and make sure the money reaches a learning center.</Lead>
          <div className="st-actions">
            <a href={register} className={buttonClasses()}>Register your club</a>
            <a href={`${BRIDGE_URL}/signin`} className={buttonClasses({ variant: "outline" })}>Sign in</a>
          </div>
        </div>
        <figure>
        <div className="st-photos">
          {PHOTOS.map((p) => <div className="st-photo" key={p.src}><Image src={p.src} alt={p.alt} fill priority sizes="(max-width: 700px) 33vw, 270px" style={{ objectPosition: p.at }} /></div>)}
        </div>
          <figcaption className="st-caption">Columbia UNICEF, a student club that raises money with us, at two of its fundraisers. In the middle, volunteers at a supply drive in Houston.</figcaption>
        </figure>
      </header>

      <section className="st-section sr-content-container" aria-labelledby="steps-heading">
        <div className="st-head"><h2 className="sr-headline" id="steps-heading">From idea to done</h2></div>
        <ol className="st-two">{STEPS.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </section>

      <section className="st-section sr-content-container" aria-labelledby="kinds-heading">
        <div className="st-split">
          <div>
            <h2 className="sr-headline" id="kinds-heading">Pick what suits your people</h2>
            <p className="st-intro">You&apos;ll see how long each one takes to plan and what you&apos;ll need, before you choose.</p>
          </div>
          <Rows>{KINDS.map((k) => <Row key={k.title} title={k.title} text={k.text} />)}</Rows>
        </div>
      </section>

      {open.length ? (
        <section className="st-section sr-content-container" aria-labelledby="open-heading">
          <div className="st-head"><h2 className="sr-headline" id="open-heading">Raise money for</h2></div>
          <Rows>{open.map((p) => <Row key={p.id} href={`/projects/${p.slug}`} link={Link} title={p.cardTitle} text={p.cardSummary} side="Read more" />)}</Rows>
        </section>
      ) : null}

      <section className="st-section sr-content-container" aria-labelledby="questions-heading">
        <div className="st-head"><h2 className="sr-headline" id="questions-heading">Good questions</h2></div>
        <div className="st-faq">{QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        <p className="st-intro">Something else? Write to <a className="st-more" href="mailto:contact@omelora.org">contact@omelora.org</a>.</p>
        <div className="st-actions is-centered"><a href={register} className={buttonClasses()}>Register your club</a></div>
      </section>
    </main>
  );
}
