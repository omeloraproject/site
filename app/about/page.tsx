import { PublicPageHeader } from "@omelora/sunrise";
import type { Metadata } from "next";
import "../site-pages.css";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "Why We Exist | Omelora",
  description:
    "How a book drive for an orphanage in Nigeria became Omelora, a youth-led nonprofit project helping young people become changemakers in education.",
};

export default function AboutPage() {
  return (
    <main>
      <PublicPageHeader
  title="Why We Exist"
  description="We rally communities to remove barriers to education."
/>

      <section className="sr-public-content sp-section">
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

    </main>
  );
}
