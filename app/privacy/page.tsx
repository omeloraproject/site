import { PublicPageHeader } from "@omelora/sunrise";
import type { Metadata } from "next";
import "../story.css";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy and cookies | Omelora",
  description: "What Omelora collects, why, who can see it, and how to have it deleted.",
};

const mail = <a href="mailto:contact@omelora.org">contact@omelora.org</a>;

export default function PrivacyPage() {
  return (
    <main className="st">
      <PublicPageHeader title="Privacy and cookies" description="What we collect, why we need it, and how to have it deleted." />
      <div className="st-doc">
        <section>
          <h2>What we collect</h2>
          <h3>When you register a club</h3>
          <p>Your name, email and role, your club and school, your city and state, whether your school allows online payments, and whether you joined the group chat. If your club has an advisor, we also ask for their name and email.</p>
          <h3>When you buy a ticket, order something or give</h3>
          <p>Your name, email, what you bought and how much you paid. You pay on Givebutter, so we never see or keep your card number.</p>
          <h3>When you volunteer</h3>
          <p>What you put in your application, such as your name, email, birthday, school and location, plus the work and hours you send us.</p>
          <h3>When you just look around</h3>
          <p>We don&apos;t run ads, and we don&apos;t track what you look at.</p>
        </section>

        <section id="cookies">
          <h2>Cookies</h2>
          <p>A cookie is a small file a website keeps in your browser. We only use what our sites need to work:</p>
          <ul>
            <li><strong>Signing in.</strong> Bridge and our fundraising site set cookies that keep you signed in and keep sign-in secure. Signing out ends that.</li>
            <li><strong>Unfinished forms.</strong> Your browser remembers what you&apos;ve typed in some Bridge forms, so you don&apos;t lose it. It isn&apos;t sent to us until you send the form.</li>
            <li><strong>Paying.</strong> Fundraiser pages load Givebutter&apos;s checkout, which may set its own cookies to take payments and prevent fraud. <a href="https://givebutter.com/privacy">Givebutter&apos;s privacy policy</a> covers those.</li>
          </ul>
          <p>You can clear or block cookies in your browser&apos;s settings. If you block ours, you won&apos;t be able to sign in.</p>
        </section>

        <section>
          <h2>How we use it</h2>
          <ul>
            <li>To check that a club is real and help it plan.</li>
            <li>To send sign-in codes, answers and news about your fundraiser.</li>
            <li>To hand out orders, give refunds, and credit the right club.</li>
            <li>To record volunteer hours.</li>
          </ul>
          <p>We don&apos;t sell your information.</p>
        </section>

        <section>
          <h2>Who can see it</h2>
          <ul>
            <li><strong>The public</strong> can see a club&apos;s name, its fundraiser page and its total. A gift made on a project or club page may show your first name and the amount.</li>
            <li><strong>Leaders and advisors of a club</strong> can see that club&apos;s orders, with buyers&apos; names, so they can hand things out.</li>
            <li><strong>Omelora staff</strong> can see what they need to run things.</li>
            <li><strong>Services we rely on</strong> store or send it for us: Airtable and Neon for records, Vercel for the websites, Resend for email, and Givebutter for payments.</li>
          </ul>
        </section>

        <section>
          <h2>Students under 18</h2>
          <p>High school students can register a club that has an advisor. We ask for the same few details as anyone else. If you&apos;re a parent or guardian and want to know what we have about your child, or want it deleted, write to us.</p>
        </section>

        <section>
          <h2>Photos</h2>
          <p>We show pictures from the centers, and clubs can add their own. We don&apos;t publish children&apos;s names with them. If you or your child is in a photo and you&apos;d like it taken down, write to {mail}.</p>
        </section>

        <section>
          <h2>See it, fix it or delete it</h2>
          <p>Write to {mail} from the email you used with us. We may need to keep records of payments, because nonprofits have to.</p>
          <p>Last updated December 24, 2026.</p>
        </section>
      </div>
    </main>
  );
}
