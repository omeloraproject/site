import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PublicPageHeader } from "@omelora/sunrise";
import { BRAND } from "@omelora/sunrise/brand";
import { SITE } from "@/lib/data";
import { readColors, readTypes } from "@/posts/lib/read.mjs";
import { Example, pictures } from "./parts";
import "../../story.css";
import "../handbook.css";
import "./posts.css";

export const metadata: Metadata = {
  alternates: { canonical: "/handbook/posts" },
  title: `Social media posts | ${BRAND.name}`,
  description: `How ${BRAND.name} designs, checks and shares its social media posts.`,
};

const RULES = [
  ["Size", "1080 by 1350 pixels. Each picture is saved at twice that size so it stays sharp."],
  ["Margins", "92 pixels on the left and right for Research, Quote and News. Every other type keeps its words at least 70 pixels from the edge."],
  ["Headlines", "Deacon Black, in capital letters."],
  ["Quotes, research, news and updates", "Sora, in sentence case."],
  ["Background", "Flat colors, or a photo that darkens into one. We don't use patterns or gradients."],
  ["Words", "White on orange, golden yellow and dark backgrounds, and dark on the other bright and pale ones. Small text is bolder on orange and golden yellow. Quote, Research, News and Project update use white."],
  ["Labels and buttons", "A dark box with rounded corners and an outline. The outline can be white or a light color that suits the card."],
  ["Slant", "Tilt the button slightly on some posts for character, and keep it level on the rest. Labels and headlines stay level."],
  ["Photos", "Natural color, with a fade only behind the words. We use our own photos wherever people appear, and free-to-use landscapes for quotes, research and news. Photos of people are saved privately, never with the website."],
  ["Amount of text", "One idea per picture. If the words don't fit, shorten them instead of making them smaller."],
];

export default function PostsPage() {
  const types = readTypes(), official = types.filter((t) => t.status === "Official"), drafts = types.filter((t) => t.status !== "Official"), social = SITE.social.filter((s) => s.icon !== "email");
  return (
    <main className="st">
      <PublicPageHeader title="Social media posts" description="Our post types, how each one should look and how to make them." />
      <div className="hb"><div className="st-doc">
        <p><Link href="/handbook">Back to the handbook</Link></p>

        <section id="types">
          <h2>Post types</h2>
          <p>Official types are ready to use. Each page covers what to write, how the post should look and what to check before sharing it.</p>
          <ul className="hp-types">{official.filter((t) => pictures(t.id).length).map((t) => {
            const [first] = pictures(t.id);
            return <li key={t.id}><Link href={`/handbook/posts/${t.id}`}><Image src={first.src} alt="" width={756} height={945} sizes="(max-width: 600px) 45vw, 230px" /><span>{t.name}</span></Link><p>{t.intro}</p></li>;
          })}</ul>
          <ul>{official.filter((t) => !pictures(t.id).length).map((t) => <li key={t.id}><Link href={`/handbook/posts/${t.id}`}>{t.name}</Link>: {t.intro}</li>)}</ul>
          <h3>Drafts</h3>
          <p>These types are still being refined. Please hold off on posting them until they&apos;re official.</p>
          <ul>{drafts.map((t) => <li key={t.id}><Link href={`/handbook/posts/${t.id}`}>{t.name}</Link>: {t.intro}</li>)}</ul>
        </section>

        <section id="making">
          <h2>Making a post</h2>
          <p>Every post starts as a short text file that anyone on the team can read and edit. Each line has a name, a colon and the words. For example, this is our quote from Malala Yousafzai:</p>
          <Example type="quote" />
          <ol>
            <li>Choose a post type, then copy the example from its page.</li>
            <li>Replace the words, and save it in the posts folder under &ldquo;saved&rdquo;.</li>
            <li>Run the draw command to make the pictures. If something is missing or too long, you&apos;ll see what to fix.</li>
            <li>Look at every picture at full size, and go through the checks on that post type&apos;s page.</li>
            <li>Ask a second person to read it before it&apos;s shared.</li>
          </ol>
          <h3>A few marks to know</h3>
          <ul>
            <li>A slash with a space on each side starts a new line in a headline.</li>
            <li>Stars around *a few words* make them stand out.</li>
            <li>&ldquo;Slide:&rdquo; starts another picture in the same post.</li>
            <li>&ldquo;Step:&rdquo; starts a new step in a How-to post.</li>
            <li>Everything after &ldquo;Caption:&rdquo; is the text that goes below the post.</li>
          </ul>
        </section>

        <section id="look">
          <h2>How our posts look</h2>
          <dl className="st-facts">{RULES.map(([name, rule]) => <div key={name}><dt>{name}</dt><dd>{rule}</dd></div>)}</dl>
        </section>

        <section id="colors">
          <h2>Colors</h2>
          <p>Use a color&apos;s name on the &ldquo;Color&rdquo; line. The small square shows the label and button color with its outline. Try not to use the same color twice in a row.</p>
          <ul className="hp-colors">{readColors().map((c) => <li key={c.name}><span style={{ background: c.hex }}><i style={{ background: c.box, borderColor: c.edge }} /></span><strong>{c.name}</strong><small>{c.hex}</small></li>)}</ul>
        </section>

        <section id="accounts">
          <h2>Our accounts</h2>
          <p>Before planning a new post, look at the latest ones so the topics, colors and photos don&apos;t repeat.</p>
          <dl className="st-facts">{social.map((s) => <div key={s.platform}><dt>{s.platform}</dt><dd><a href={s.href} target="_blank" rel="noopener noreferrer">{s.href.replace("https://", "")}</a></dd></div>)}</dl>
        </section>
      </div></div>
    </main>
  );
}
