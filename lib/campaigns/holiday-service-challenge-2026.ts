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
};

export const HOLIDAY_CHALLENGE_2026 = {
  name: "Holiday Service Challenge 2026",
  path: "/holiday-service-challenge-2026",
  startDate: "2026-11-15",
  endDate: "2026-12-18",
  datesLabel: "November 15 to December 18, 2026",
  /** Last day clubs can turn in money they raised offline. */
  offlineDeadlineLabel: "December 18",
  goal: 3_000,
  /**
   * Money Omelora has attributed to this campaign, in dollars. Update by hand.
   * Count only funds credited to the 2026 challenge. Earlier team totals, such as Columbia UNICEF's
   * reported $600, stay with those teams and are not added here.
   */
  raised: 0,
  contactEmail: "kyra@omelora.org",
  partnerTeam: { id: "recisTIqxtMMd3Sxh", label: "Columbia UNICEF" },
  budget: [
    { use: "Divine Wounds Christmas gifts, food, and essentials", min: 2000, max: 2000 },
    { use: "Al Musa Charity Foundation holiday support", min: 500, max: 1000 },
  ] satisfies BudgetLine[],
  projects: [
    {
      title: "Christmas Gifts for Martina’s Orphans",
      projectId: "reclFURktqDPhrNWS",
      text: "Gifts, food, and essentials for the children at Divine Wounds in Nsukka, Nigeria.",
    },
    {
      title: "Holiday Support for Wasima’s Orphans",
      projectId: "recGRBioMdGNrpK2E",
      text: "Holiday support for the children Al Musa Charity Foundation serves in Budaka, Uganda.",
    },
  ] satisfies CampaignProject[],
} as const;
