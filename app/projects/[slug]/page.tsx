import { Breadcrumbs, buttonClasses, Row, Rows } from "@omelora/sunrise";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import type { Metadata } from "next";
import { OrgIcon } from "@omelora/sunrise/org-link";
import { getProjectBySlug, getPublicProjects } from "@/lib/projects";
import { getTeamsForProject } from "@/lib/teams";
import { BRIDGE_URL, clubFromCode, registerUrl } from "@/lib/fundraise";
import { PROOF } from "@/lib/proof";
import { PROJECT_FUNDS } from "@/lib/project-funds";
import { formatUsd } from "@/lib/format";
import { readableLocation, teamOrg } from "@/lib/orgs";
import { ProjectGallery } from "@/components/projects/ProjectGallery";
import { SITE } from "@/lib/data";
import { ShareButton } from "@/components/projects/ShareButton";
import "../../story.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ club?: string; team?: string; register?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, { club: code }] = await Promise.all([params, searchParams]);
  const [project, club] = await Promise.all([getProjectBySlug(slug).catch(() => null), clubFromCode(code)]);
  return project
    ? {
        // A club's own link greets the club when someone shares it in a message.
        title: club && project.signUpOpen ? `${club.name}, let's fundraise together!` : `${project.name} | Omelora`,
        description: project.cardSummary ?? project.summary ?? undefined,
        alternates: { canonical: `/projects/${project.slug}` },
        openGraph: project.imageUrl ? { images: [project.imageUrl] } : undefined,
      }
    : { title: "Project not found | Omelora" };
}

const CONTACT_EMAIL = "contact@omelora.org";

/** Story paragraphs without repeats: a line that already appears inside another is dropped. */
function storyParagraphs(parts: (string | null)[]): string[] {
  const clean = parts.map((p) => p?.trim()).filter((p): p is string => Boolean(p));
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return clean.filter((p, i) => !clean.some((other, j) => j !== i && norm(other).includes(norm(p)) && (norm(other) !== norm(p) || j < i)));
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const code = query.team ?? query.club;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  if (project.slug !== slug) {
    const preserved = new URLSearchParams();
    if (query.club) preserved.set("club", query.club);
    if (query.team) preserved.set("team", query.team);
    if (query.register) preserved.set("register", query.register);
    const suffix = preserved.toString();
    permanentRedirect(`/projects/${project.slug}${suffix ? "?" + suffix : ""}`);
  }

  // Old links opened a form on this page. Clubs register in Bridge now, and their own code goes along.
  if (query.register === "true" && project.signUpOpen) redirect(registerUrl(project.slug, code));

  const [teams, all, invited] = await Promise.all([
    getTeamsForProject(project.id), getPublicProjects().catch(() => []), project.signUpOpen ? clubFromCode(code) : null,
  ]);
  const place = [project.centerName, readableLocation(project.centerLocation)].filter(Boolean).join(", ");
  // Finished projects at the same center show people that what they raise gets there.
  const before = all.filter((p) => p.id !== project.id && p.status === "Completed" && p.center && p.center.id === project.center?.id);
  const story = storyParagraphs([project.cardSummary, project.summary, project.description]);
  const percent = project.goal > 0 ? Math.min(100, Math.round((project.amountRaised / project.goal) * 100)) : 0;
  const funds = PROJECT_FUNDS[project.id] ?? [];
  const register = registerUrl(project.slug, code);
  const proof = PROOF[project.id];
  // Older records keep only the number of students in Impact Report.
  const students = project.impactReport && /^\d+$/.test(project.impactReport) ? project.impactReport : null;
  // Once a project is done, the delivery leads its photos, and the rest are further down with captions.
  const done = project.status === "Completed";
  const proofPhotos = (proof?.photos ?? []).slice(done ? 1 : 0);
  const gallery = [...(done ? (proof?.photos ?? []).slice(0, 1).map((p) => ({ id: p.src, src: p.src, thumb: p.src, width: p.width, height: p.height })) : []), ...project.photos];
  const facts = [
    students && { label: "Students there", value: students },
    project.dates && { label: "Fundraising", value: project.dates },
    project.clubTarget > 0 && { label: "Clubs we hope will join", value: String(project.clubTarget) },
    project.goal > 0 && project.clubTarget > 0 && { label: "If they all do, each one raises about", value: formatUsd(Math.ceil(project.goal / project.clubTarget)) },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact));

  return (
    <main className="st">
      <Breadcrumbs items={[{ label: "Projects", href: "/projects" }, { label: project.name }]} />
      <div className="sr-fund sr-content-container" style={{ "--fund": "var(--sr-blue-bright)" } as React.CSSProperties}>
        <header className="sr-fund-head">
          <h1 className="sr-headline">{project.name}</h1>
        </header>
        <div className="sr-fund-grid">
          <div className="st-gallery">
            <ProjectGallery photos={gallery} title={project.name} />
            {done && proof?.photos[0] ? <p className="st-place">{proof.photos[0].caption}</p> : null}
            {place ? <p className="st-place">For {place}</p> : null}
          </div>

          <aside className="sr-fund-panel" id="register">
            {invited ? <p><strong>{invited.name}</strong>, we&apos;d love to have you on this one.</p> : null}
            {project.goal > 0 ? (
              <div>
                <p className="sr-fund-raised">{formatUsd(project.amountRaised)}</p>
                <p className="st-place">raised of {formatUsd(project.goal)}{project.supporterCount ? `, from ${project.supporterCount} ${project.supporterCount === 1 ? "gift" : "gifts"}` : ""}</p>
                <div className="st-bar" role="progressbar" aria-label="Money raised" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>
              </div>
            ) : null}
            <div className="st-buttons">
              {project.signUpOpen ? <a className={buttonClasses()} href={register}>Fundraise with your club</a> : null}
              {project.status !== "Completed" ? <a className={buttonClasses({ variant: "outline" })} href={SITE.hero.donateLink}>Donate</a> : null}
              <ShareButton label="Share project" />
            </div>
            {proof?.onTheWay ? <p className="st-place">On its way. We&apos;ll post pictures when it arrives.</p> : null}
            {project.status === "Completed" ? <p className="st-place">This project is done. Thank you to everyone who helped.</p> : null}
            {!done ? <p className="st-place">The Donate button goes to Omelora&apos;s main page, so that gift isn&apos;t only for this project.{teams.some((t) => t.giveUrl) ? <> To give to this one, <a className="st-more" href="#teams">pick a club&apos;s fundraiser</a>.</> : null}</p> : null}
            {project.signUpOpen ? <p className="st-place">Already registered? <a className="st-more" href={`${BRIDGE_URL}/signin`}>Sign in to join</a></p> : null}
            {project.status !== "Completed" ? <p className="st-place">Omelora is a project of The Hack Foundation, a 501(c)(3) nonprofit. <Link className="st-more" href="/fiscal-sponsorship">How the money moves</Link></p> : null}
            {facts.length ? <dl className="sr-fund-facts">{facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl> : null}
          </aside>

          <div className="sr-fund-body st-body">
            {story.length ? <section>{project.status === "Completed" ? <h2>What got done</h2> : null}{story.map((paragraph, i) => <p key={i} className={i ? undefined : "sr-lead"}>{paragraph}</p>)}</section> : null}

            {proof ? <section id="delivery"><h2>{proof.title}</h2>{proof.text.map((t) => <p key={t}>{t}</p>)}{proof.source ? <p><a className="st-more" href={proof.source.href}>{proof.source.label}</a></p> : null}
              {proofPhotos.length ? <div className="st-proof">{proofPhotos.map((p) => <figure key={p.src}><Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(max-width: 700px) 100vw, 340px" /><figcaption>{p.caption}</figcaption></figure>)}</div> : null}
            </section> : null}

            {funds.length ? <section><h2>Where the money goes</h2><Rows>{funds.map((f) => <Row key={f.use} title={f.use} text={f.detail} side={<strong>{formatUsd(f.amount)}</strong>} />)}</Rows></section> : null}

            {teams.length || !(done || proof?.onTheWay) ? <section id="teams">
              <h2>Clubs on this project</h2>
              {teams.length ? (
                <Rows>{teams.map((p) => <Row key={p.id} href={p.giveUrl ?? `/teams/${p.team.slug}`} media={<OrgIcon {...teamOrg(p.team)} size={44} />} title={p.team.name} text={p.giveUrl ? "See their fundraiser" : undefined} side={p.raised > 0 ? formatUsd(p.raised) : undefined} />)}</Rows>
              ) : <p>{project.signUpOpen ? <>No clubs yet. <a href={register}>Register yours</a> and be the first.</> : "No clubs are listed for this project."}</p>}
            </section> : null}

            {project.signUpOpen ? (
              <section>
                <h2>If your club joins</h2>
                <ol className="st-steps">
                  <li><div><strong>Pick a fundraiser</strong><p>You&apos;ll do it on <Link href="/bridge">Bridge</Link>, our planning site. We&apos;ll suggest ideas that fit your school and your time.</p></div></li>
                  <li><div><strong>Get your page</strong><p>People pay online, so your club never handles cash. Posters and captions are included.</p></div></li>
                  <li><div><strong>See what you did</strong><p>Watch what comes in, and hear from us when it reaches the center.</p></div></li>
                </ol>
                <p><Link href="/clubs">More about fundraising with us</Link></p>
              </section>
            ) : null}

            {project.impactReport && Number.isNaN(Number(project.impactReport)) ? <section><h2>What it did</h2><p>{project.impactReport}</p></section> : null}

            {before.length ? <section><h2>What clubs already did here</h2><Rows>{before.map((p) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <Row key={p.id} href={`/projects/${p.slug}`} link={Link} media={p.imageUrl ? <img className="st-row-photo" src={p.imageUrl} alt="" loading="lazy" /> : null} title={p.name} text={p.cardSummary} />
            ))}</Rows></section> : null}

            {project.supporters.length ? <section><h2>Recent gifts</h2><Rows>{[...project.supporters].sort((a, b) => b.date.localeCompare(a.date)).map((s) => <Row key={s.id} title={s.name} side={formatUsd(s.amount)} />)}</Rows></section> : null}

            {project.activities.length ? <section><h2>Other ways to help</h2><Rows>{project.activities.map((a) => <Row key={a.id} href={a.url} title={a.title} text={[a.track, a.where].filter(Boolean).join(" · ") || "Volunteer activity"} />)}</Rows></section> : null}

            <section id="contact"><h2>Questions?</h2><p>Write to <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(project.name)}`}>{CONTACT_EMAIL}</a>.</p></section>
          </div>
        </div>
      </div>
    </main>
  );
}
