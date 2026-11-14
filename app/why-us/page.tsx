import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Why Omelora?",
  description:
    "Learn why Omelora exists: our story, the problem we're solving, and how we're making education accessible for young people worldwide.",
};

export default function WhyUs() {
  return (
    <>
      {/* Page Hero */}
      <section className="heroSection">
        <div className="inner">
          <h1 className="text-5xl md:text-7xl font-bold text-center text-orange uppercase ft-deacon">
            Why <span className="heroHash">#</span>Omelora?
          </h1>
        </div>
      </section>

      {/* Our Story */}
      <section style={{ padding: "4rem 0", borderBottom: "1.5px solid rgba(67,66,66,0.12)" }}>
        <div className="inner">
          <div style={{ maxWidth: "680px", margin: "0 auto" }}>
            <div className="ft-deacon text-4xl uppercase" style={{ marginBottom: "1.5rem", color: "var(--orange)" }}>
              Our Story
            </div>
            <p className="ft-athletics" style={{ fontSize: "1.15rem", lineHeight: "1.85", color: "var(--ink)", marginBottom: "1.25rem" }}>
              While on a trip to Nigeria with her mother, Kyra visited a nearby orphanage and saw young people with too few learning materials to support their futures. Books were limited and outdated, and the deeper issue was bigger than supplies alone: so much useful information existed, but it was not reaching the young people who needed it most.
            </p>
            <p className="ft-athletics" style={{ fontSize: "1.15rem", lineHeight: "1.85", color: "var(--ink)", marginBottom: "1.25rem" }}>
              Kyra's first attempt was simple: she organized a book drive and helped gather 400 books for the kids. Their matron was deeply moved by the donation, but Kyra realized that books alone were only a starting point. As she thought more, she saw that education was full of untapped opportunity. Nonprofits, researchers, and organizations were producing valuable reports, curricula, and resources on agriculture, climate, health, literacy and more, yet most of it was written for adults, policymakers, or technical audiences rather than young people.
            </p>
            <p className="ft-athletics" style={{ fontSize: "1.15rem", lineHeight: "1.85", color: "var(--ink)" }}>
              Kyra realized the real barrier was not just a lack of information: it was a lack of <em>accessible</em> information. That realization led to Omelora: a project built to turn important knowledge into learning tools and to help young people become changemakers in their own communities. Omelora exists so everyone can become an Omelora, a changemaker.
            </p>
          </div>
        </div>
      </section>

      {/* The Problem */}
      <section style={{ padding: "4rem 0", background: "var(--orange)", borderBottom: "none" }}>
        <div className="inner">
          <div style={{ maxWidth: "680px", margin: "0 auto" }}>
            <div className="ft-deacon text-4xl uppercase" style={{ marginBottom: "1.5rem", color: "var(--white)" }}>
              The Problem
            </div>
            <p className="ft-athletics" style={{ fontSize: "1.15rem", lineHeight: "1.85", color: "rgba(255,255,255,0.9)", marginBottom: "1.25rem" }}>
              Today, millions of young people are surrounded by information, but much of it is too complex, too technical, or too digital to be useful. Reports, curricula, and educational resources are often created for institutions — not for children and youth who are meant to inherit the problems those materials describe.
            </p>

            {/* Stat callouts */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem", margin: "2rem 0" }}>
              {[
                { stat: "55%", detail: "of young people can't read a simple story." },
                { stat: "80%", detail: "of schools don't teach biodiversity." },
                { stat: "Millions", detail: "lack the health literacy to navigate basic medical care." },
              ].map(({ stat, detail }) => (
                <div key={stat} style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1.25rem",
                  borderLeft: "3px solid rgba(255,255,255,0.5)",
                  paddingLeft: "1.25rem",
                }}>
                  <span className="ft-deacon" style={{ fontSize: "2rem", color: "var(--white)", whiteSpace: "nowrap" }}>{stat}</span>
                  <span className="ft-athletics" style={{ fontSize: "1.1rem", color: "rgba(255,255,255,0.85)" }}>{detail}</span>
                </div>
              ))}
            </div>

            <p className="ft-athletics" style={{ fontSize: "1.15rem", lineHeight: "1.85", color: "rgba(255,255,255,0.9)" }}>
              These are life skills, and millions of young people are growing up without them. The knowledge exists. It was just never made for them.
            </p>
          </div>
        </div>
      </section>

      {/* The Solution */}
      <section style={{ padding: "4rem 0", borderBottom: "1.5px solid rgba(67,66,66,0.12)" }}>
        <div className="inner">
          <div style={{ maxWidth: "680px", margin: "0 auto" }}>
            <div className="ft-deacon text-4xl uppercase" style={{ marginBottom: "1.5rem", color: "var(--orange)" }}>
              The Solution
            </div>
            <p className="ft-athletics" style={{ fontSize: "1.15rem", lineHeight: "1.85", color: "var(--ink)", marginBottom: "1.25rem" }}>
              Omelora bridges global gaps in education by making pivotal health, environment, and literacy education more accessible and engaging for young people. We partner with nonprofits to adapt their content for youth audiences, transforming reports, articles, and educational resources into offline-accessible learning kits — workbooks, activity sheets, coloring pages, and bookmarks.
            </p>
            <p className="ft-athletics" style={{ fontSize: "1.15rem", lineHeight: "1.85", color: "var(--ink)", marginBottom: "2rem" }}>
              Through our partner work, we generate support that helps power our monthly campaigns, providing learning tools to learning centers in need. By turning information into something young people can understand and use, Omelora helps build agency, expand opportunity, and activate the next generation of changemakers.
            </p>


          </div>
        </div>
      </section>

    </>
  );
}