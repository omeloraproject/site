import {
  countsTowardTotals,
  extractRecordIdFromSlug,
  fetchAllDonations,
  getRecord,
  listAllRecords,
  slugifySegment,
  type Donation,
} from "@/lib/airtable";
import { FUNDRAISE_URL } from "@/lib/fundraise";
import { getPublicProjectsByIds, type ProjectSummary } from "@/lib/projects";

/*
 * Teams are groups that fundraise for Projects. Airtable holds:
 *   Teams          one row per Team. Only Status "Approved" is public.
 *   Team Fundraisers  one row per Team supporting one Project, with that Team's goal.
 *   Donations      "Linked Team Project" gives a gift Team credit. The gift still
 *                  links to its Project, so it counts once for each.
 * Organizer Email never leaves the server.
 */

type Attachment = { url: string; thumbnails?: { large?: { url: string } } };

type TeamFields = {
  "Team Name"?: string;
  Slug?: string;
  Status?: string;
  Description?: string;
  "Organization Type"?: string;
  "Organization Name"?: string;
  Location?: string;
  Logo?: Attachment[];
  "Cover Image"?: Attachment[];
  Organizer?: string;
  "Organizer Email"?: string;
  "Linked Person"?: string[];
  "Linked Team Projects"?: string[];
  /** Money the Team raised outside the donation feed, as reported to Omelora. */
  "Reported Raised"?: number;
  /** Campaigns the Team registered for, such as "2026 Holiday Service Challenge". */
  Campaigns?: string[];
  /** Where the club is with Omelora (Discovered … Registered … Active). Internal only. */
  "Relationship Status"?: string;
};

type TeamProjectFields = {
  Name?: string;
  /** The club's giving page on fundraise.omelora.org/give/… Set by Fundraise. */
  Slug?: string;
  "Givebutter Code"?: string;
  "Linked Team"?: string[];
  "Linked Project"?: string[];
  "Fundraising Goal"?: number;
  "Start Date"?: string;
  "Target Date"?: string;
  Status?: string;
  "Why We're Supporting"?: string;
};

export const ORGANIZATION_TYPES = ["School Club", "University Organization", "Community Organization", "Independent Team", "Other"] as const;

/** Public facts about a Team. No organizer contact details. */
export type TeamPublic = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  organizationType: string | null;
  organizationName: string | null;
  location: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  /** Reported total from the Team record. Counted with verified gifts as whichever is larger, so the same money never counts twice. */
  reportedRaised: number;
};

/** One Team's support for one Project, with verified totals. */
export type TeamParticipation = {
  id: string;
  team: TeamPublic;
  projectId: string;
  goal: number;
  status: string;
  why: string | null;
  targetDate: string | null;
  raised: number;
  donationCount: number;
  /** Where to give to this club, once its page is up. */
  giveUrl: string | null;
};

const image = (a?: Attachment[]) => a?.[0]?.thumbnails?.large?.url || a?.[0]?.url || null;
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const text = (v: string | undefined) => v?.trim() || null;

export function buildTeamSlug(name: string, id: string): string {
  const part = slugifySegment(name.replace(/['’]/g, ""));
  return part ? `${part}-${id}` : id;
}

function toTeam(record: { id: string; fields: TeamFields }): TeamPublic {
  const f = record.fields;
  const name = text(f["Team Name"]) ?? "Team";
  return {
    id: record.id,
    slug: buildTeamSlug(name, record.id),
    name,
    description: text(f.Description),
    organizationType: text(f["Organization Type"]),
    organizationName: text(f["Organization Name"]),
    location: text(f.Location),
    logoUrl: image(f.Logo),
    coverUrl: image(f["Cover Image"]),
    reportedRaised: num(f["Reported Raised"]),
  };
}

/** Teams and Team Fundraisers may not exist in every base yet. Missing tables read as empty. */
async function safeList<T>(table: string, formula?: string) {
  try {
    return await listAllRecords<T>(table, formula ? { filterByFormula: formula } : undefined);
  } catch (error) {
    console.warn(`[teams] ${table} read failed:`, error instanceof Error ? error.message : error);
    return [];
  }
}

function verifiedTotals(donations: Donation[]) {
  const totals = new Map<string, { raised: number; count: number }>();
  for (const d of donations) {
    if (!d.teamProjectId || !countsTowardTotals(d.status)) continue;
    const t = totals.get(d.teamProjectId) ?? { raised: 0, count: 0 };
    t.raised += d.value;
    t.count += 1;
    totals.set(d.teamProjectId, t);
  }
  return totals;
}

/** Every participation of an Approved Team, with verified totals. One read of each table. */
export async function getPublicParticipations(): Promise<TeamParticipation[]> {
  const [teams, links, donations] = await Promise.all([
    safeList<TeamFields>("Teams", "{Status}='Approved'"),
    safeList<TeamProjectFields>("Team Fundraisers"),
    fetchAllDonations(),
  ]);
  if (!teams.length || !links.length) return [];
  const teamById = new Map(teams.map((t) => [t.id, toTeam(t)]));
  const totals = verifiedTotals(donations);
  return links.flatMap((link) => {
    const team = teamById.get(link.fields["Linked Team"]?.[0] ?? "");
    const projectId = link.fields["Linked Project"]?.[0];
    const status = link.fields.Status?.trim() || "Active";
    // Only Active and Completed links are public. Withdrawn and Pending Approval links stay private.
    if (!team || !projectId || !["Active", "Completed"].includes(status)) return [];
    const t = totals.get(link.id);
    return [{
      id: link.id,
      team,
      projectId,
      goal: num(link.fields["Fundraising Goal"]),
      status,
      why: text(link.fields["Why We're Supporting"]),
      targetDate: text(link.fields["Target Date"]),
      raised: t?.raised ?? 0,
      donationCount: t?.count ?? 0,
      giveUrl: link.fields.Slug && link.fields["Givebutter Code"] ? `${FUNDRAISE_URL}/give/${encodeURIComponent(link.fields.Slug)}` : null,
    }];
  });
}

/** One Approved team's name, page and logo. Null when missing or not approved. */
export async function getTeamRef(id: string): Promise<{ id: string; name: string; slug: string; logoUrl: string | null } | null> {
  const record = await getRecord<TeamFields>("Teams", id);
  if (!record || record.fields.Status !== "Approved") return null;
  const { name, slug, logoUrl } = toTeam(record);
  return { id, name, slug, logoUrl };
}

/** Approved Teams supporting a Project, most raised first. */
export async function getTeamsForProject(projectId: string): Promise<TeamParticipation[]> {
  const all = await getPublicParticipations();
  return all.filter((p) => p.projectId === projectId).sort((a, b) => b.raised - a.raised || a.team.name.localeCompare(b.team.name));
}

export type TeamCard = TeamPublic & {
  current: (TeamParticipation & { project: ProjectSummary }) | null;
  raised: number;
  goal: number;
};

/** Approved Teams for /teams, with the Project each one supports now. */
export async function getApprovedTeams(): Promise<TeamCard[]> {
  const participations = await getPublicParticipations();
  const projects = await getPublicProjectsByIds(participations.map((p) => p.projectId));
  const projectById = new Map(projects.map((p) => [p.id, p]));
  const byTeam = new Map<string, TeamCard>();
  for (const p of participations) {
    const project = projectById.get(p.projectId);
    if (!project) continue;
    const card = byTeam.get(p.team.id) ?? { ...p.team, current: null, raised: 0, goal: 0 };
    const isOpen = p.status === "Active" && project.status !== "Completed";
    if (isOpen && !card.current) {
      card.current = { ...p, project };
      card.raised = p.raised;
      card.goal = p.goal;
    }
    byTeam.set(p.team.id, card);
  }
  // Teams without an open project still show, with their latest totals hidden.
  return [...byTeam.values()].sort((a, b) => Number(!a.current) - Number(!b.current) || b.raised - a.raised || a.name.localeCompare(b.name));
}

export type TeamPage = TeamPublic & {
  current: Array<TeamParticipation & { project: ProjectSummary }>;
  previous: Array<TeamParticipation & { project: ProjectSummary }>;
};

/** One Approved Team with its open and past Projects. Null when missing or not approved. */
export async function getTeamBySlug(slug: string): Promise<TeamPage | null> {
  const id = extractRecordIdFromSlug(slug);
  if (!id) return null;
  let record: { id: string; fields: TeamFields } | null = null;
  try {
    record = await getRecord<TeamFields>("Teams", id);
  } catch {
    return null;
  }
  if (!record || record.fields.Status !== "Approved") return null;
  const participations = (await getPublicParticipations()).filter((p) => p.team.id === id);
  const projects = await getPublicProjectsByIds(participations.map((p) => p.projectId));
  const projectById = new Map(projects.map((p) => [p.id, p]));
  const withProject = participations.flatMap((p) => {
    const project = projectById.get(p.projectId);
    return project ? [{ ...p, project }] : [];
  });
  const open = (p: (typeof withProject)[number]) => p.status === "Active" && p.project.status !== "Completed";
  return { ...toTeam(record), current: withProject.filter(open), previous: withProject.filter((p) => !open(p)) };
}

/**
 * Clubs signed up for each project, by name. Public facts only.
 * Includes clubs still Pending Approval, so a club shows as soon as it's in. `slug` is set only for Approved teams,
 * since only those have a public page.
 */
export async function getClubsByProject(projectIds: string[]): Promise<Record<string, { id: string; name: string; slug: string | null; logoUrl: string | null }[]>> {
  const [rows, links] = await Promise.all([
    listAllRecords<TeamFields>("Teams", { filterByFormula: "OR({Status}='Approved', {Status}='Pending Approval')" }),
    listAllRecords<TeamProjectFields>("Team Fundraisers"),
  ]);
  const teams = new Map(rows.map((t) => [t.id, { ...toTeam(t), approved: t.fields.Status === "Approved" }]));
  return Object.fromEntries(projectIds.map((projectId) => {
    const ids = links
      .filter((l) => l.fields["Linked Project"]?.[0] === projectId && ["Active", "Completed"].includes(l.fields.Status?.trim() || "Active"))
      .flatMap((l) => l.fields["Linked Team"]?.[0] ?? []);
    const clubs = [...new Set(ids)].flatMap((id) => teams.get(id) ?? [])
      .map(({ id, name, slug, logoUrl, approved }) => ({ id, name, slug: approved ? slug : null, logoUrl }))
      .sort((a, b) => a.name.localeCompare(b.name));
    return [projectId, clubs];
  }));
}
