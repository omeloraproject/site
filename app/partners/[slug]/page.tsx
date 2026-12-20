import { typography } from "@omelora/sunrise";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgIcon } from "@omelora/sunrise/org-link";
import { getPartnerBySlug } from "@/lib/partners";
import "@/components/guide/guide.css";
import "./partner-page.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const partner = await getPartnerBySlug((await params).slug).catch(() => null);
  if (!partner) return { title: "Partner not found | Omelora" };
  return {
    title: `${partner.org.name} | Omelora`,
    description: partner.description ?? `Omelora's projects with ${partner.org.name}.`,
    alternates: { canonical: partner.path },
    openGraph: partner.org.imageUrl ? { images: [partner.org.imageUrl] } : undefined,
  };
}

export default async function PartnerPage({ params }: Props) {
  const { slug } = await params;
  const partner = await getPartnerBySlug(slug);
  if (!partner) notFound();
  if (partner.path !== `/partners/${slug}`) permanentRedirect(partner.path);

  return (
    <main className="hsg is-project">
      <div className="hsg-panel">
        <header className="hsg-section pp-org-head">
          <OrgIcon {...partner.org} size={72} />
          <div>
            <h1 className={typography.pageTitle}>{partner.org.name}</h1>
            {partner.location && <p className="hsg-dates">{partner.location}</p>}
          </div>
        </header>
        {partner.description && <section className="hsg-section pp-prose" aria-label="About"><p>{partner.description}</p></section>}
        <section className="hsg-section" aria-labelledby="projects-heading">
          <h2 id="projects-heading" className={typography.sectionTitle}>Projects</h2>
          {partner.projects.length > 0 ? (
            <ul className="pp-rows">
              {partner.projects.map((p) => (
                <li key={p.id}>
                  <Link href={`/projects/${p.slug}`} className="pp-row">
                    {p.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="pp-row-photo" src={p.imageUrl} alt="" loading="lazy" />
                    )}
                    <span className="pp-row-main">
                      <strong>{p.name}</strong>
                      {p.cardSummary && <span className="pp-muted">{p.cardSummary}</span>}
                    </span>
                    {p.status === "Completed" && <span className="pp-row-side">Completed</span>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="hsg-muted">No public projects yet.</p>}
        </section>
      </div>
    </main>
  );
}
