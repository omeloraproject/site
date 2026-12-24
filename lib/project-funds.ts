/**
 * Optional "where the money goes" lines per project, keyed by the Airtable project id.
 * Add an entry to show a short budget on that project's page. A project with no entry
 * shows no budget. Edit the lines here as the plan firms up.
 */
export type FundsLine = { use: string; amount: number; detail?: string };

export const PROJECT_FUNDS: Record<string, FundsLine[]> = {
  // Computer Lab for Martina's Students: 250 computers in all, 30 already in, 220 to go.
  recK4yJnH8E1buTX6: [
    { use: "Computers for the lab", amount: 20000, detail: "The 220 still needed, about $90 each. We buy them in Nigeria, and this includes Hack Club's 7%." },
  ],
};
