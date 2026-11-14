import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import "../site-pages.css";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "Our Story | Omelora",
  description:
    "How a book drive for an orphanage in Nigeria became Omelora, a youth-led nonprofit helping young people become changemakers in education.",
};

const PROBLEM_STATS = [
  { stat: "55%", detail: "of young people can't read a simple story." },
  { stat: "80%", detail: "of schools don't teach biodiversity." },
  { stat: "Millions", detail: "lack the health literacy to navigate basic medical care." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="Our Story" lead="Omelora means changemaker in Igbo. We help young people become changemakers in their communities." />

      <section className="sp-section">
        <div className="sp-wrap sp-prose">
          <p>
            While on a trip to Nigeria with her mother, Kyra visited a nearby orphanage and saw young people with too few learning
            materials to support their futures. Books were limited and outdated, and the deeper issue was bigger than supplies alone:
            so much useful information existed, but it was not reaching the young people who needed it most.
          </p>
          <p>
            Kyra&apos;s first attempt was simple: she organized a book drive and helped gather 400 books for the kids. Their matron was
            deeply moved by the donation, but Kyra realized that books alone were only a starting point. As she thought more, she saw
            that education was full of untapped opportunity. Nonprofits, researchers, and organizations were producing valuable
            reports, curricula, and resources on agriculture, climate, health, literacy and more, yet most of it was written for
            adults, policymakers, or technical audiences rather than young people.
          </p>
          <p>
            Kyra realized the real barrier was not just a lack of information: it was a lack of <em>accessible</em> information. That
            realization led to Omelora: a project built to turn important knowledge into learning tools and to help young people
            become changemakers in their own communities. Omelora exists so everyone can become an Omelora, a changemaker.
          </p>
          <p>
            The name Omelora means &ldquo;changemaker&rdquo; in Igbo, an African language. We believe young people can create real
            change in their communities when given the tools, trust, and opportunity to lead.
          </p>
        </div>
      </section>

      <section className="sp-section is-tinted">
        <div className="sp-wrap">
          <h2 className="sp-title ft-deacon">The Problem</h2>
          <div className="sp-prose">
            <p>
              Today, millions of young people are surrounded by information, but much of it is too complex, too technical, or too
              digital to be useful. Reports, curricula, and educational resources are often created for institutions, not for the
              children and youth who are meant to inherit the problems those materials describe.
            </p>
          </div>
          <div className="sp-cards" style={{ marginTop: "2.5rem" }}>
            {PROBLEM_STATS.map((s) => (
              <div key={s.stat} className="sp-card">
                <h3 className="ft-deacon" style={{ fontSize: "2.25rem", color: "var(--red)" }}>{s.stat}</h3>
                <p>{s.detail}</p>
              </div>
            ))}
          </div>
          <div className="sp-prose" style={{ marginTop: "2.5rem" }}>
            <p>These are life skills, and millions of young people are growing up without them. The knowledge exists. It was just never made for them.</p>
          </div>
        </div>
      </section>

      <section className="sp-section">
        <div className="sp-wrap">
          <h2 className="sp-title ft-deacon">How We Work</h2>
          <div className="sp-prose">
            <p>
              Omelora gives young people the tools to lead Education Action Projects with trusted community partners. Learning
              centers tell us what their students need. Omelora provides the structure, and young changemakers collect, create,
              and deliver it.
            </p>
            <p>
              Internationally, we go further than supplies: we help schools start small programs, like school farms and mini
              libraries, that keep supporting their students long after we leave.
            </p>
          </div>
          <div className="sp-actions">
            <Link href="/programs" className="sp-btn">Our programs</Link>
            <Link href="/team" className="sp-btn is-outline">Meet our team</Link>
          </div>
        </div>
      </section>
    </>
  );
}
