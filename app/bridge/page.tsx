import { buttonClasses, PublicPageHeader } from "@omelora/sunrise";
import type { Metadata } from "next";
import Link from "next/link";
import { BRIDGE_URL, registerUrl } from "@/lib/fundraise";
import "../story.css";

export const metadata: Metadata = {
  alternates: { canonical: "/bridge" },
  title: "What is Bridge? | Omelora",
  description: "Bridge is Omelora's own site, where clubs plan fundraisers and volunteers find activities.",
};

export default function BridgePage() {
  return (
    <main className="st">
      <PublicPageHeader title="What is Bridge?" description="Bridge is Omelora's own site for the people who do the work. Clubs plan fundraisers there, and volunteers find activities." />
      <div className="st-doc">
        <section>
          <h2>If you&apos;re in a club</h2>
          <ul>
            <li>Pick a project and a fundraiser that suits your school.</li>
            <li>Get a page with checkout, posters and captions.</li>
            <li>See what came in, the fees, and what&apos;s left for the project.</li>
            <li>Hand your club over when new leaders take over.</li>
          </ul>
          <div className="st-actions"><a className={buttonClasses()} href={registerUrl()}>Register your club</a></div>
        </section>

        <section>
          <h2>If you volunteer</h2>
          <ul>
            <li>Sign up for an activity run by Omelora or one of our partners.</li>
            <li>Send in your work, and see your hours once we&apos;ve checked them.</li>
          </ul>
          <p><Link href="/volunteer">How to volunteer</Link></p>
        </section>

        <section>
          <h2>If you advise a club</h2>
          <p>When a club adds your email, you can sign in to see its plans and what it has raised. High school clubs need their advisor to approve before they go live. College clubs can add an advisor, but don&apos;t have to. <Link href="/advisors">More for advisors</Link></p>
        </section>

        <section>
          <h2>Signing in</h2>
          <p>There&apos;s no password. Type your email, and we&apos;ll send you a six-digit code. Use the same email you registered with.</p>
          <p>You don&apos;t need Bridge to donate or buy a ticket. People pay on <Link href="/fiscal-sponsorship#money">Givebutter</Link>, without an account.</p>
          <div className="st-actions"><a className={buttonClasses({ variant: "outline" })} href={`${BRIDGE_URL}/signin`}>Sign in to Bridge</a></div>
        </section>
      </div>
    </main>
  );
}
