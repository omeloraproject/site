import type { Activity } from "@/lib/activities";
import { opportunityFor } from "@/lib/opportunities";

/** The volunteer application. It lands in Airtable, and staff review it in Bridge. */
export const APPLY_URL = "https://form.fillout.com/t/2VfsyEfiduus";

/** Where every "join" link goes. The page explains the options before the form. */
export const JOIN_PATH = "/volunteer#join";

/**
 * The kinds of work volunteers do. `categories` are the Airtable Activities categories that count as each kind,
 * so a kind only says it's open when something in it really is. `planned` ones have never run: we'd like to offer them,
 * but only with a partner who can do it safely.
 */
export const KINDS = [
  { id: "letters", title: "Write to students", text: "Letters of encouragement that reach students along with their books and supplies.", categories: ["Letters", "Bookmarks"], planned: false },
  { id: "materials", title: "Create learning materials", text: "Write and check worksheets, lessons and workbooks, or translate them so students can learn in their own language.", categories: ["Translation", "Educational Content", "Curriculum Development", "Coloring Pages"], planned: false },
  { id: "projects", title: "Support a project", text: "Raise money for a learning center, or collect, sort and pack the things its students need.", categories: ["Fundraising", "School Kits", "Care Kits"], planned: false },
  { id: "learning", title: "Help students learn", text: "Tutoring, mentoring and reading with students, only through organizations that approve and train their own volunteers.", categories: ["Tutoring", "Mentoring", "Literacy"], planned: true },
  { id: "access", title: "Get lessons to more people", text: "Make lessons easier to see, hear and use, and help build libraries that work without internet.", categories: ["Accessibility", "Offline Learning"], planned: true },
] as const;

export type Kind = (typeof KINDS)[number];

/** Activities people can join today. */
export const openActivities = (activities: Activity[]) => activities.filter((a) => a.status === "open");

export const openIn = (kind: Kind, open: Activity[]) => open.filter((a) => { const role = opportunityFor(a.id); return role ? role.kind === kind.id : a.category && (kind.categories as readonly string[]).includes(a.category); }).length;

/** Someone else picks and trains the volunteers: a partner, or an independent program with its own sign-up, like UPchieve. */
export const isPartnerRun = (a: Pick<Activity, "id" | "source">) => a.source === "Partnership" || !!opportunityFor(a.id)?.external;
/** Featured roles come first in short lists. */
export const featuredFirst = (a: Activity, b: Activity) => Number(!!opportunityFor(b.id)?.featured) - Number(!!opportunityFor(a.id)?.featured);
