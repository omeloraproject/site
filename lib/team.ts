import { listAllRecords } from "@/lib/airtable";

/**
 * The "Our Team" section on the home page: active People whose latest role is
 * one of TEAM_ROLES, in this order. Their photo comes from the Picture field.
 */
const TEAM_ROLES = ["Executive Director", "Track Director"];

type Attachment = { url: string; thumbnails?: { large?: { url: string } } };

type TeamFields = {
  "First Name"?: string;
  "Last Name"?: string;
  "Latest Position"?: (string | null)[];
  "Latest Role"?: string[];
  Picture?: Attachment[];
  Bio?: string;
};

export type TeamMember = { id: string; name: string; title: string | null; photoUrl: string | null; bio: string | null };

export async function getTeam(): Promise<TeamMember[]> {
  const roleMatch = TEAM_ROLES.map((role) => `FIND('${role}', ARRAYJOIN({Latest Role}))`).join(", ");
  const records = await listAllRecords<TeamFields>("People", {
    filterByFormula: `AND({Status}='Active', OR(${roleMatch}))`,
  });
  const rank = (f: TeamFields) => {
    const i = TEAM_ROLES.findIndex((role) => f["Latest Role"]?.includes(role));
    return i === -1 ? TEAM_ROLES.length : i;
  };
  return records
    .sort((a, b) => rank(a.fields) - rank(b.fields))
    .map(({ id, fields }) => {
      const photo = fields.Picture?.[0];
      const title = fields["Latest Position"]?.find((t) => t?.trim()) || fields["Latest Role"]?.[0];
      return {
        id,
        name: [fields["First Name"], fields["Last Name"]].filter(Boolean).join(" ").trim() || "Omelora",
        title: title?.trim() || null,
        photoUrl: photo?.thumbnails?.large?.url || photo?.url || null,
        bio: fields.Bio?.trim() || null,
      };
    });
}
