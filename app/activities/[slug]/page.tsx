import { Breadcrumbs } from "@omelora/sunrise";
import { PageTitle, Badge, typography } from "@omelora/sunrise";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getActivities, getActivityBySlug, getPeopleByIds, getProjectLinks, formatShortDate, isPastDue, shortName, BRIDGE_URL } from "@/lib/activities";
import { getPartnershipsById } from "@/lib/partners";
import { OrgLink } from "@/components/org-link";
import { isPartnerRun } from "@/lib/volunteering";
import { opportunityFor } from "@/lib/opportunities";
import { RolePage } from "./role-page";
import { SignUpCard } from "./sign-up-card";
import "../activities.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const activity = await getActivityBySlug((await params).slug).catch(() => null);
  if (!activity) return { title: "Activity not found | Omelora" };
  const title = `${activity.title} | Omelora`, text = activity.description ? plain(activity.description) : "", role = opportunityFor(activity.id);
  // Ends at a sentence, so shared links never stop in the middle of a word.
  const description = text ? (text.slice(0, 200).match(/^[\s\S]*[.!?](?=\s|$)/)?.[0] ?? text.slice(0, 160)) : undefined;
  return {
    title, description,
    alternates: { canonical: `/activities/${activity.slug}` },
    // A page's own preview replaces the site's, picture included.
    openGraph: { title: role ? `Volunteer as a ${activity.title}` : activity.title, description, url: `/activities/${activity.slug}`, siteName: "Omelora", type: "website", images: [{ url: "/imgs/opengraph.png", width: 1200, height: 630, alt: "Omelora" }] },
    twitter: { card: "summary_large_image", title: role ? `Volunteer as a ${activity.title}` : activity.title, description, images: ["/imgs/opengraph.png"] },
  };
}

/** Markdown links stay as [text](url) in Airtable. Plain text keeps just the link text. */
const MD_LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
const plain = (text: string) => text.replace(MD_LINK, "$1");

/** Turns [text](url) and bare URLs into links. Bare links show their site name, e.g. "docs.google.com". */
function linkify(text: string) {
  return text.split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s]+)/g).map((part, i) => {
    const md = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (md) return <a key={i} href={md[2]}>{md[1]}</a>;
    if (!/^https?:\/\//.test(part)) return <span key={i}>{part}</span>;
    const href = part.replace(/[.,;:!?)]+$/, "");
    let label = href;
    try { label = new URL(href).hostname.replace(/^www\./, ""); } catch {}
    return (
      <span key={i}>
        <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
        {part.slice(href.length)}
      </span>
    );
  });
}

/**
 * Text in quotes is sample text to copy; everything else is a step.
 * A quote can span several lines, like a sample letter: open the quote on its first line and close it on its last.
 */
function instructionBlocks(text: string) {
  const blocks: { sample: boolean; text: string }[] = [];
  let open: string[] | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/^[-•*]\s*/, "").trim();
    if (open) {
      if (/[”"]$/.test(line)) {
        open.push(line.slice(0, -1));
        blocks.push({ sample: true, text: open.join("\n").trim() });
        open = null;
      } else open.push(line);
      continue;
    }
    if (!line) continue;
    const quoted = line.match(/^[“"]([\s\S]*)[”"]$/);
    if (quoted && line.length > 1) blocks.push({ sample: true, text: quoted[1].trim() });
    else if (/^[“"]/.test(line)) open = [line.slice(1)];
    else blocks.push({ sample: false, text: line.replace(/\s*alongside this sample text:\s*$/i, "") });
  }
  if (open) blocks.push({ sample: true, text: open.join("\n").trim() });
  return blocks;
}

export default async function ActivityPage({ params }: Props) {
  const { slug } = await params, activity = await getActivityBySlug(slug);
  if (!activity) notFound();
  const role = opportunityFor(activity.id);
  if (role && slug !== role.slug) permanentRedirect(`/activities/${role.slug}`);
  if (role) return <RolePage role={role} activity={activity} openIds={(await getActivities().catch(() => [])).filter((a) => a.status === "open").map((a) => a.id)} />;

  const people = await getPeopleByIds(activity.signUpIds.slice(0, 5)).catch(() => []);
  const byId = new Map(people.map((p) => [p.id, p]));
  const recent = activity.signUpIds.slice(0, 5).flatMap((id) => {
    const p = byId.get(id);
    return p ? [{ id, name: shortName(p), initials: p.initials }] : [];
  });

  const [partnerships, projects] = await Promise.all([
    getPartnershipsById(),
    getProjectLinks(),
  ]);
  const partners = activity.partnerIds.flatMap(id =>
    partnerships[id] ? [partnerships[id]] : []
  );
  const supports = activity.projectIds.flatMap(id =>
    projects[id] ? [projects[id]] : []
  );

  const byPartner = isPartnerRun(activity) && partners.length > 0;

  const deadline = formatShortDate(activity.endDate);
  const facts = [
    activity.format === "In person" && activity.location ? `In person, ${activity.location}` : activity.format,
    activity.category,
    activity.languages.length ? `Needs ${activity.languages.join(" or ")}` : null,
    activity.variableHours ? "Variable hours" : activity.hours > 0 ? `${activity.hours} ${activity.hours === 1 ? "hour" : "hours"}` : null,
    deadline ? `${isPastDue(activity.endDate) ? "Was due" : "Due"} ${deadline}` : "Ongoing",
    activity.needsApplication ? "Application needed" : null,
  ].filter(Boolean) as string[];

  // Group steps, with each sample block under the step before it.
  const blocks = activity.instructions ? instructionBlocks(activity.instructions) : [];
  const steps: { text: string; samples: string[] }[] = [];
  for (const b of blocks) {
    if (b.sample && steps.length) steps[steps.length - 1].samples.push(b.text);
    else steps.push({ text: b.text, samples: [] });
  }

  return (
    <>
      <Breadcrumbs items={[
        { label: "Activities", href: "/activities" },
        { label: activity.title },
      ]} />
      <main className="act">
      <div className="act-wrap act-detail">
        <div className="act-detail-grid">
          <article>
            <PageTitle>{activity.title}</PageTitle>
            <p className="act-host act-orgs">
              <span>{byPartner ? "Run by" : partners.length ? "Run by Omelora for" : "Run by Omelora"}</span>
              {partners.map((org) => <OrgLink key={org.id} org={org} />)}
            </p>
            {facts.length > 0 && (
              <ul className="act-facts" aria-label="Details">
                {facts.map((f) => <li key={f}><Badge variant="outline">{f}</Badge></li>)}
              </ul>
            )}
            {supports.length > 0 && (
              <p className="act-supports">
                Supports{" "}
                {supports.map((project, i) => (
                  <span key={project.slug}>
                    {i > 0 && ", "}
                    <Link href={`/projects/${project.slug}`}>{project.name}</Link>
                  </span>
                ))}
              </p>
            )}
            {!activity.endDate && activity.status !== "closed" && (
              <p className={`act-body ${typography.body}`}>
                This one is ongoing. Sign up once, then send in your
                hours through Bridge as you go.
              </p>
            )}
            {activity.description && <p className={`act-body ${typography.body}`}>{linkify(activity.description)}</p>}
            {steps.length > 0 && (
              <section className={`act-steps ${typography.body}`} aria-labelledby="act-steps-title">
                <h2 id="act-steps-title" className={typography.sectionTitle}>Instructions</h2>
                <ol>
                  {steps.map((s, i) => (
                    <li key={i}>
                      <span className="act-step-n" aria-hidden>{i + 1}</span>
                      <div>
                        {linkify(s.text.replace(/^\d+[.)]\s+/, ""))}
                        {s.samples.map((t, j) => (
                          <div key={j} className="act-sample">
                            <p>{t.includes("\n") ? "Example" : "Copy this message"}</p>
                            <p>{linkify(t)}</p>
                          </div>
                        ))}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </article>
          <SignUpCard
            activityId={activity.id}
            status={activity.status}
            slotsFilled={activity.slotsFilled}
            slotsTotal={activity.slotsTotal}
            recent={recent}
            bridgeHref={`${BRIDGE_URL}/start/${activity.id}`}
            note={isPartnerRun(activity)
              ? `Sign up in Bridge to get the application and keep track of your work. ${byPartner ? partners.map((p) => p.name).join(" and ") : "The partner"} chooses and trains its own volunteers, so signing up doesn't guarantee a spot.`
              : "Sign up in Bridge, then send in your work there when it's done."}
          />
        </div>
      </div>
    </main>
    </>
  );
}
