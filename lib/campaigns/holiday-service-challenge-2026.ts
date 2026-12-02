/**
 * Holiday Service Challenge 2026: every figure the public page shows.
 * Edit this file to change dates, the running total, the budget or the project cards.
 */

export type BudgetLine = { use: string; min: number; max: number };

export type CampaignProject = {
  title: string;
  /** Airtable Projects record. null until the record is confirmed; the card then shows no link or photo. */
  projectId: string | null;
  text: string;
  /** Optional note on the project page saying what a gift there funds. */
  designation?: string;
};

export const HOLIDAY_CHALLENGE_2026 = {
  name: "Holiday Service Challenge 2026",
  path: "/holiday-service-challenge-2026",
  startDate: "2026-11-15",
  endDate: "2026-12-18",
  datesLabel: "November 15 to December 18, 2026",
  /** Last day clubs can turn in money they raised offline. */
  offlineDeadlineLabel: "December 18",
  goal: 8_000,
  /**
   * Money Omelora has attributed to this campaign, in dollars. Update by hand.
   * Count only funds credited to the 2026 challenge. Earlier team totals, such as Columbia UNICEF's
   * reported $600, stay with those teams and are not added here.
   */
  raised: 0,
  /** Campaign Givebutter page. Clubs choose "Fundraise" there to make their own page. */
  givebutterUrl: "https://givebutter.com/kfk2025" as string | null,
  /** Value saved in the Teams "Campaigns" field for every registered club. */
  airtableCampaign: "2026 Holiday Service Challenge",
  /** Cache tag on the participating-teams list. The register route expires it so a new club shows right away. */
  rosterTag: "holiday-2026-roster",
  contactEmail: "kyra@omelora.org",
  /** Person clubs contact with questions. Also the reply-to on the signup email. */
  organizer: { name: "Kyra Ezikeuzor", handle: "@kyraezikeuzor", email: "koe2103@columbia.edu" },
  /** Google Calendar booking page. Clubs book a meeting titled with their club name. */
  meetingUrl: "https://calendar.app.google/jEZBQo5eVuLz8t8S6",
  /** Date clubs should book their meeting by. */
  meetingDeadlineLabel: "December 6",
  partnerTeam: { id: "recisTIqxtMMd3Sxh", label: "Columbia UNICEF" },
  budget: [
    { use: "50 refurbished laptops", min: 4259, max: 4259 },
    { use: "Starlink installation and first year of service", min: 444, max: 444 },
    { use: "Divine Wounds Christmas gifts, food, and essentials", min: 2000, max: 2000 },
    { use: "Al Musa Charity Foundation holiday support", min: 500, max: 1000 },
  ] satisfies BudgetLine[],
  projects: [
    {
      title: "Christmas Gifts for Martina’s Orphans",
      projectId: "reclFURktqDPhrNWS",
      text: "Gifts, food, and essentials for the children at Divine Wounds in Nsukka, Nigeria.",
      designation: "Gifts made through this item drive support the selected Christmas items for Divine Wounds.",
    },
    {
      title: "Holiday Support for Wasima’s Orphans",
      projectId: "recGRBioMdGNrpK2E",
      text: "Holiday support for the children Al Musa Charity Foundation serves in Budaka, Uganda.",
    },
    {
      title: "Computer Lab for Martina’s Students",
      projectId: "recK4yJnH8E1buTX6",
      text: "About 50 more laptops and a year of Starlink internet for a lab that has 30 computers.",
    },
  ] satisfies CampaignProject[],
} as const;
