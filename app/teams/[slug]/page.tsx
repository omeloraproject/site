import { Breadcrumbs } from "@omelora/sunrise";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { LuArrowRight as ArrowRight, LuMapPin as MapPin } from "react-icons/lu";
import { getTeamBySlug, type TeamPage } from "@/lib/teams";
import { textColor, typography } from "@omelora/sunrise";
import { ShareButton } from "@/components/projects/ShareButton";
import { TeamAvatar } from "@/components/teams/TeamAvatar";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const team = await getTeamBySlug(slug).catch(() => null);
  if (!team) return { title: "Team not found | Omelora" };
  const image = team.coverUrl || team.current[0]?.project.imageUrl || team.logoUrl;
  return {
    title: `${team.name} | Omelora Teams`,
    description: team.description ?? `Support ${team.name}'s fundraiser for an Omelora education project.`,
    alternates: { canonical: `/teams/${team.slug}` },
    openGraph: image ? { images: [image] } : undefined,
  };
}

type Participation = TeamPage["current"][number];


function ProjectList({ entries }: { entries: Participation[] }) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {entries.map((p) => (
        <li key={p.id} className="py-4">
          <Link href={`/projects/${p.project.slug}`} className="flex items-center gap-4 hover:underline">
            {p.project.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.project.imageUrl} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
            )}
            <span className={typography.cardTitle}>{p.project.cardTitle || p.project.name}</span>
            <ArrowRight className="ml-auto h-4 w-4 shrink-0" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function TeamFundraisingPage({ params }: Props) {
  const { slug } = await params;
  const team = await getTeamBySlug(slug);
  if (!team) notFound();
  if (team.slug !== slug) permanentRedirect(`/teams/${team.slug}`);

  const projects = [...new Map(
    [...team.current, ...team.previous].map(p => [p.project.slug, p])
  ).values()];

  return (
    <>
      <Breadcrumbs items={[
        { label: "Teams", href: "/teams" },
        { label: team.name },
      ]} />
      <main className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-10 sm:py-14">
      <header className="flex flex-col items-center text-center">
        <TeamAvatar id={team.id} name={team.name} logoUrl={team.logoUrl} size="lg" />
        <h1 className={`mt-4 !text-center ${typography.pageTitle} ${textColor.primary}`}>{team.name}</h1>
        {(team.organizationName || team.location) && (
          <p className={`mt-2 flex flex-wrap items-center justify-center gap-x-2 ${typography.metadata} ${textColor.secondary}`}>
            {team.organizationName}
            {team.organizationName && team.location && <span aria-hidden>·</span>}
            {team.location && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden />{team.location}</span>}
          </p>
        )}
      </header>
      <div className="mt-6 flex justify-center">
        <ShareButton label="Share this team" size="md" />
      </div>

      <section className="mt-8">
        <h2 className={`mb-3 ${typography.sectionTitle}`}>Projects</h2>
        {projects.length > 0 ? (
          <ProjectList entries={projects} />
        ) : (
          <p className={typography.metadata}>
            This team has not participated in any projects yet.
          </p>
        )}
      </section>
    </main>
    </>
  );
}
