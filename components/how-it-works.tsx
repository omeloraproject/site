"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";

const STEPS = [
  { title: "Learn", img: "/imgs/how-mobilize.jpg", alt: "Omelora chapter members together at school", text: "We ask learning centers what their students need." },
  // Previous Solve photo, kept to switch back: img "/imgs/how-equip.jpg", alt "Volunteers running a supply drive table".
  { title: "Solve", img: "/imgs/how-solve-unicef.jpg", alt: "UNICEF club members at a fundraising table", text: "We plan a project, and clubs raise the money." },
  { title: "Deliver", img: "/imgs/how-support.jpg", alt: "Children at a partner learning center", text: "We bring it to the center and show you the results." },
];

const WHY = [
  { title: "We find the barrier", text: "We work with learning centers to find the exact problems that keep their students from learning." },
  { title: "We build a solution", text: "For each problem, we design a project that fixes it." },
  { title: "Clubs fund it", text: "Advocacy clubs rally their schools and communities to raise the money for each project." },
  { title: "We deliver it", text: "We use the funds to bring the solution to the learning center." },
];

const TABS = ["why", "how", "where"] as const;
type Tab = (typeof TABS)[number];

/** How it works: a Why / How / Where switch that opens on How. */
export function HowItWorks() {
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
        {tab === "how" && (
          <ul className="oh-howrow">
            {STEPS.map(s => (
              <li key={s.title}>
                <div className="oh-step-img"><Image src={s.img} alt={s.alt} fill sizes="(max-width: 700px) 96px, 300px" /></div>
                <div><h3>{s.title}</h3><p>{s.text}</p></div>
              </li>
            ))}
          </ul>
        )}
        {tab === "how" && <p className="oh-advisors">Advisor or parent? <Link href="/advisors">How the money works</Link></p>}

        {tab === "why" && (
          <div className="oh-panelbox">
            <p className="oh-panel-lead">We break barriers in education, one learning center at a time.</p>
            <ol className="oh-why">
              {WHY.map((w, i) => <li key={w.title}><span>{i + 1}</span><div><h3>{w.title}</h3><p>{w.text}</p></div></li>)}
            </ol>
            <Link className="oh-panel-link" href="/about">Read our story</Link>
          </div>
        )}

        {tab === "where" && (
          <div className="oh-panelbox">
            <p>Clubs and teams organize drives and fundraisers in their own schools and towns. Each one backs a partner learning center&apos;s project, in places like Nigeria, Uganda and Indonesia. What they raise and collect goes to that center.</p>
            <p className="oh-panel-note">We work with student UNICEF, Rotary and Circle K clubs to get this done.</p>
          </div>
        )}
      </div>
    </section>
  );
}
