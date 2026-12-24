import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProgramCards } from "@/components/program-cards";
import "../home.css";
import "../site-pages.css";

export const metadata: Metadata = {
  alternates: { canonical: "/volunteer" },
  title: "Our Programs | Omelora",
  description: "Volunteer with Omelora or start a chapter: the ways young people bring learning resources to their communities.",
};

export default function ProgramsPage() {
  return (
    <>
      <PageHero
        title="Volunteer with us"
        lead="Give your time from wherever you are, or start a chapter where you live."
      />
      <section className="home-section">
        <div className="home-wide">
          <ProgramCards />
        </div>
      </section>
    </>
  );
}
