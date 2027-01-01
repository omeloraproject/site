import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonClasses, Lead, Row, Rows } from "@omelora/sunrise";
import { VolunteerKinds } from "@/components/volunteer-kinds";
import { formatShortDate, getActivities, type Activity } from "@/lib/activities";
import { BRIDGE_URL } from "@/lib/fundraise";
import { getPartnershipsById } from "@/lib/partners";
import { opportunityFor } from "@/lib/opportunities";
import { APPLY_URL, isPartnerRun, JOIN_PATH, openActivities, featuredFirst } from "@/lib/volunteering";
import "../story.css";

export const metadata: Metadata = {
  alternates: { canonical: "/volunteer" },
  title: "Volunteer for accessible education | Omelora",
  description: "Write to students, translate lessons or support a project. Find volunteer work that helps more young people learn, often from home.",
};

const PHOTOS = [
  { src: "/imgs/proof/lab-at-the-desks.webp", alt: "Three students in Nigeria, seen from behind, each working on a laptop at a wooden desk", at: "50% 60%" },
  { src: "/imgs/how-equip.jpg", alt: "Volunteers setting out food on a table at a drive", at: "50% 35%" },
  { src: "/imgs/proof/martina-care-items.webp", alt: "Packaged blankets, knit hats, bags and small toys laid out to send", at: "50% 50%" },
];
const STEPS = [
  { title: "Join once", text: "Fill in one short form. We read every one, and email you when your account is ready." },
  { title: "Choose something you like", text: "Each activity says what you'll do, who runs it, how long it takes and when it's due." },
  { title: "Do the work", text: "Follow the instructions in Bridge, the site where our volunteers sign in. Partners may train you first." },
  { title: "See what you've done", text: "Send in your work. Once we've checked it, your hours are on your record, and you can print a certificate." },
];
const QUESTIONS: [string, React.ReactNode][] = [
  ["Do I need to be in a club?", <>No. Volunteering is for anyone on their own. If you do have a club, it can <Link href="/clubs">raise money for a project</Link> too.</>],
  ["How much time does it take?", "It depends on what you choose. Some activities take an hour or two. Others are ongoing, and you do them at your own pace."],
  ["Is there an age limit?", "It depends on the activity. Partner organizations set their own rules, including age, so read their application first. If you're not sure, ask us."],
  ["Will I talk to students directly?", "Not through us. Letters go through Omelora and the learning center. We'll only list tutoring or mentoring when another organization approves and trains its own volunteers, and we never share a student's contact details."],
  ["Can I get service hours?", "Yes. Send in your work through Bridge and we'll check it. Approved hours stay on your record. Ask your school first if it has its own rules about what counts."],
  ["Does joining mean I'll get a spot?", "Joining lets you sign up for activities on our board. Partner organizations choose their own volunteers, so they may ask you to apply, and they may not have room for everyone."],
];

const hours = (a: Activity) => a.variableHours ? "Hours vary" : a.hours > 0 ? `${a.hours} ${a.hours === 1 ? "hour" : "hours"}` : null;
const when = (a: Activity) => a.endDate ? `Due ${formatShortDate(a.endDate)}` : "Ongoing";

function OpenList({ items, names }: { items: Activity[]; names?: Record<string, { name: string }> }) {
  return (
    <Rows>
      {items.slice(0, 4).map((a) => (
        <Row key={a.id} href={`/activities/${a.slug}`} link={Link} title={a.title}
          text={[names && (opportunityFor(a.id)?.organization.name ?? a.partnerIds.flatMap((id) => names[id]?.name ?? []).join(", ")), a.format, hours(a), when(a)].filter(Boolean).join(" · ")} />
      ))}
    </Rows>
  );
}

export default async function VolunteerPage() {
  const [activities, partners] = await Promise.all([getActivities().catch(() => null), getPartnershipsById().catch(() => ({}))]);
  const open = activities && openActivities(activities);
  const ours = open?.filter((a) => !isPartnerRun(a)).sort(featuredFirst) ?? [];
  const theirs = open?.filter(isPartnerRun).sort(featuredFirst) ?? [];
  return (
    <main className="st is-narrow">
      <header className="st-hero sr-content-container">
        <div className="st-hero-copy">
          <h1 className="sr-headline">Volunteer for accessible education</h1>
          <Lead>Give your time and skills to help more young people get the education they deserve, from wherever you are when the work allows it.</Lead>
          <div className="st-actions">
            <Link href="/activities" className={buttonClasses()}>Explore opportunities</Link>
            <Link href={JOIN_PATH} className={buttonClasses({ variant: "outline" })}>Join as a volunteer</Link>
          </div>
          <p className="st-note">Already joined? <a className="st-more" href={`${BRIDGE_URL}/dashboard`}>Sign in to Bridge</a></p>
        </div>
        <figure>
          <div className="st-photos">
            {PHOTOS.map((p) => <div className="st-photo" key={p.src}><Image src={p.src} alt={p.alt} fill loading="eager" sizes="(max-width: 700px) 33vw, 270px" style={{ objectPosition: p.at }} /></div>)}
          </div>
          <figcaption className="st-caption">Students using laptops our projects sent to Nigeria, volunteers at a drive in Houston, and supplies ready to send.</figcaption>
        </figure>
      </header>

      <section className="st-section sr-content-container" aria-labelledby="why-heading">
        <div className="st-split">
          <h2 className="sr-headline" id="why-heading">Books and laptops are only part of it</h2>
          <p className="st-intro is-first">A student still needs a lesson in a language they understand, a worksheet at the right level, and someone who&apos;s rooting for them. Money can&apos;t do all of that. People can, a few hours at a time.</p>
        </div>
      </section>

      <section className="st-section sr-content-container" aria-labelledby="kinds-heading">
        <div className="st-head"><h2 className="sr-headline" id="kinds-heading">What you can do</h2></div>
        <VolunteerKinds open={open} />
        <p className="st-intro">What&apos;s open changes through the year. We can&apos;t offer the planned ones yet. They&apos;ll start when we have the right partner.</p>
      </section>

      <section className="st-section sr-content-container" aria-labelledby="open-heading">
        <div className="st-head"><h2 className="sr-headline" id="open-heading">Open now</h2><Link href="/activities">See all activities</Link></div>
        {open ? (
          <div className="st-split">
            <div>
              <h3 className="st-sub">Run by Omelora</h3>
              <p className="st-small">We give you the instructions and check your work.</p>
              {ours.length ? <OpenList items={ours} /> : <p className="st-empty">Nothing is open right now. New activities go up through the year.</p>}
            </div>
            <div>
              <h3 className="st-sub">Run by other organizations</h3>
              <p className="st-small">These education organizations choose and train their own volunteers.</p>
              {theirs.length ? <OpenList items={theirs} names={partners} /> : <p className="st-empty">No other organization is looking for volunteers right now.</p>}
            </div>
          </div>
        ) : <p className="st-empty">We can&apos;t load activities right now. Please try again soon.</p>}
      </section>

      <section className="st-section sr-content-container" aria-labelledby="steps-heading">
        <div className="st-head"><h2 className="sr-headline" id="steps-heading">How it works</h2></div>
        <ol className="st-two">{STEPS.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </section>

      <section className="st-section sr-content-container" id="join" aria-labelledby="join-heading">
        <div className="st-join">
          <h2 className="sr-headline" id="join-heading">Join as a volunteer</h2>
          <p>You only do this once. After that, you can sign up for activities run by Omelora or by our partners. Some partners have their own application, training or age rules, and they decide who they take.</p>
          <p>Since 2024, 3,221 people have signed up to volunteer with us.</p>
          <div className="st-actions">
            <a href={APPLY_URL} target="_blank" rel="noopener noreferrer" className={buttonClasses()}>Fill in the form</a>
            <a href={`${BRIDGE_URL}/dashboard`} className={buttonClasses({ variant: "outline" })}>I&apos;ve already joined</a>
          </div>
        </div>
      </section>

      <section className="st-section sr-content-container" aria-labelledby="questions-heading">
        <div className="st-head"><h2 className="sr-headline" id="questions-heading">Good questions</h2></div>
        <div className="st-faq">{QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        <p className="st-intro">Something else, or run an education program that needs volunteers? Write to <a className="st-more" href="mailto:contact@omelora.org">contact@omelora.org</a>.</p>
      </section>
    </main>
  );
}
