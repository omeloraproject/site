import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageHeader } from "@omelora/sunrise";
import { BRAND } from "@omelora/sunrise/brand";
import { readTypes } from "@/posts/lib/read.mjs";
import { Example, pictures } from "../parts";
import "../../../story.css";
import "../../handbook.css";
import "../posts.css";

type Props = { params: Promise<{ type: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => readTypes().map((t) => ({ type: t.id }));
const find = async ({ params }: Props) => { const { type } = await params; return readTypes().find((t) => t.id === type) ?? notFound(); };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const t = await find(props);
  return { alternates: { canonical: `/handbook/posts/${t.id}` }, title: `${t.name} posts | ${BRAND.name}`, description: t.intro };
}

/** "**Title**: the words" becomes a name and its explanation. Other lines stay as they are. */
const split = (line: string) => { const m = line.match(/^\*\*(.+?)\*\*( \(optional\))?: (.+)$/); return m && { name: m[1], optional: !!m[2], rest: m[3] }; };
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

export default async function PostTypePage(props: Props) {
  const t = await find(props), images = pictures(t.id), sections = t.body.split(/^## /m).filter(Boolean).map((s) => { const [title, ...lines] = s.trim().split("\n"); return { title, items: lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2)) }; });
  return (
    <main className="st">
      <PublicPageHeader title={t.name} description={t.intro} />
      <div className="hb"><div className="st-doc">
        <p><Link href="/handbook/posts">All post types</Link></p>
        {t.status !== "Official" && <p className="hb-message">This type is a draft. Its instructions describe where the design stands today and may change, so please hold off on posting it until it&apos;s official.</p>}
        {images.length > 0 && <ul className={images.length > 1 ? "hp-slides" : "hp-slides is-one"}>{images.map((p, i) => <li key={p.src}><Image src={p.src} alt={`${t.name} example, picture ${i + 1} of ${images.length}`} width={756} height={945} sizes="(max-width: 600px) 45vw, 340px" /></li>)}</ul>}
        {sections.map((s) => {
          const facts = s.items.map(split);
          return (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {facts.every((f) => f !== null) ? <dl className="st-facts">{facts.map((f) => <div key={f.name}><dt>{f.name}{f.optional && <small className="hp-optional">Optional</small>}</dt><dd>{capital(f.rest)}</dd></div>)}</dl> : <ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul>}
            </section>
          );
        })}
        <section>
          <h2>Example to copy</h2>
          <p>{images.length ? "This is the text file behind the pictures above." : "Copy this text and replace the words with your own."}</p>
          <Example type={t.id} />
        </section>
      </div></div>
    </main>
  );
}
