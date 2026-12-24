"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const STEPS = [
  { title: "Listen", img: "/imgs/uganda.jpg", at: "50% 40%", alt: "A full classroom in Uganda, with two visitors talking to students at the front", text: "We work with schools, learning centers and educational organizations to understand what students need and what's standing in their way." },
  { title: "Rally", img: "/imgs/how-solve-unicef.jpg", at: "50% 48%", alt: "Four Columbia UNICEF members behind their fundraising table", text: "Student clubs come together to raise money for projects that provide books, computers, internet access and other essential learning resources." },
  { title: "Volunteer", img: "/imgs/proof/martina-book-boxes.webp", at: "50% 50%", alt: "Donated children's books sorted into open boxes", text: "Young people give their time and skills to support educational programs, create learning materials and help more students access learning opportunities." },
  { title: "Deliver", img: "/imgs/proof/lab-students-with-laptops.webp", at: "50% 55%", alt: "Two rows of students in uniform in Nigeria, the front row holding laptops", text: "Together with our partners, we put these contributions to work, bringing educational resources and opportunities to the communities that need them." },
];

const TABS = ["why", "how", "where"] as const;
type Tab = (typeof TABS)[number];

const Panel = ({ img, at, alt, title, children }: { img: string; at: string; alt: string; title: string; children: ReactNode }) => (
  <div className="oh-panel">
    <div className="oh-panel-img"><Image src={img} alt={alt} fill sizes="(max-width: 700px) 100vw, 400px" style={{ objectPosition: at }} /></div>
    <div className="oh-panel-copy"><h2>{title}</h2>{children}</div>
  </div>
);

/** How it works: a Why / How / Where switch that opens on How. `places` are the towns with a project, past or current. */
export function HowItWorks({ places }: { places: string[] }) {
  const [tab, setTab] = useState<Tab>("how");
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  /** Left and right arrows move between tabs, as screen reader users expect. */
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const next = (TABS.indexOf(tab) + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
    setTab(TABS[next]);
    buttons.current[next]?.focus();
  }
  return (
    <section className="oh-steps" id="how-it-works" aria-label="How it works">
      <div className="oh-tabs" role="tablist" aria-label="How it works" onKeyDown={onKey}>
        {TABS.map((t, i) => (
          <button key={t} ref={el => { buttons.current[i] = el; }} type="button" role="tab" id={`hiw-tab-${t}`} aria-controls={`hiw-panel-${t}`} aria-selected={tab === t} tabIndex={tab === t ? 0 : -1} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="oh-tabpanel" role="tabpanel" id={`hiw-panel-${tab}`} aria-labelledby={`hiw-tab-${tab}`}>
        {tab === "why" && (
          <Panel img="/imgs/proof/martina-books.webp" at="50% 60%" alt="About fifty children and staff at an orphanage in Nigeria, holding up books" title="Opportunity begins with education.">
            <p>Every young person deserves the resources, technology and support they need to learn. We&apos;re bringing young people together to help make that possible.</p>
            <Link className="oh-panel-link" href="/about">Read our story</Link>
          </Panel>
        )}

        {tab === "how" && (
          <>
            <h2 className="oh-how-title">Together, we make education more accessible.</h2>
            <ul className="oh-howrow">
              {STEPS.map(s => (
                <li key={s.title}>
                  <div className="oh-step-img"><Image src={s.img} alt={s.alt} fill sizes="(max-width: 560px) 100vw, (max-width: 960px) 50vw, 260px" style={{ objectPosition: s.at }} /></div>
                  <div><h3>{s.title}</h3><p>{s.text}</p></div>
                </li>
              ))}
            </ul>
            <p className="oh-advisors">Advisor or parent? <Link href="/advisors">How the money works</Link></p>
          </>
        )}

        {tab === "where" && (
          <Panel img="/imgs/how-mobilize.jpg" at="50% 40%" alt="Six Key Club members together at their school" title="Local action. Global opportunity.">
            <p>We work with learning centers and educational organizations to address barriers within their communities, while connecting young volunteers and partner clubs across borders.</p>
            <dl className="oh-where">
              {places.length > 0 && <div><dt>Our projects</dt><dd>{places.join(" · ")}</dd></div>}
              <div><dt>Our volunteers</dt><dd>People have signed up from 43 US states and 65 countries.</dd></div>
              <div><dt>Our partners</dt><dd>Some teach online, so what volunteers make with them can reach learners far from our own projects.</dd></div>
            </dl>
          </Panel>
        )}
      </div>
    </section>
  );
}
