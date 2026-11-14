import Link from "next/link";
import type { Metadata } from "next";
import { LuArrowLeft as ArrowLeft } from "react-icons/lu";
import { getPublicProjects } from "@/lib/projects";
import { ORGANIZATION_TYPES } from "@/lib/teams";
import { TeamForm } from "@/components/teams/TeamForm";
import { textColor, typography } from "@/styles/typography";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/teams/new" },
  title: "Start a Team | Omelora",
  description: "Bring your school club, organization or friends together to fundraise for a verified Omelora education project.",
};

type Props = { searchParams: Promise<{ project?: string }> };

export default async function StartTeamPage({ searchParams }: Props) {
  const { project } = await searchParams;
  const projects = (await getPublicProjects())
    .filter((p) => p.status !== "Completed")
    .map((p) => ({ id: p.id, name: p.name, place: p.centerName || p.centerLocation, imageUrl: p.imageUrl }));
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/teams" className={`inline-flex items-center gap-1.5 ${typography.metadata} ${textColor.secondary} hover:text-foreground`}>
        <ArrowLeft className="h-4 w-4" aria-hidden /> Teams
      </Link>
      <h1 className={`${typography.pageTitle} mt-3 ${textColor.primary}`}>Start a Team</h1>
      <p className={`${typography.body} mt-2 ${textColor.secondary}`}>
        A Team is a group raising money together for an Omelora project: a school club, a university organization, a group of friends or anyone else.
      </p>
      <div className="mt-6">
        <TeamForm projects={projects} organizationTypes={ORGANIZATION_TYPES} initialProjectId={project ?? null} />
      </div>
    </main>
  );
}
