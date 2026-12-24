/**
 * Facts for the advisors and fiscal sponsorship pages that only Omelora's staff can confirm.
 * Each one is left off the page while it is null. Fill it in once you've checked it.
 */
export const TRUST: {
  /** The adult an advisor or parent can reach. */
  responsibleAdult: { name: string; role?: string; email: string; profileUrl?: string } | null;
  /** Omelora's public ledger, if transparency mode is on. */
  publicLedgerUrl: string | null;
  /** Omelora's own page on Hack Club's site. */
  sponsorListingUrl: string | null;
  /** What the fiscal sponsor keeps, in a full sentence. Until then the page gives Hack Club's standard 7%. */
  sponsorFee: string | null;
  /** Paperwork that is okay for anyone to see, like the 501(c)(3) letter. Put the files in public/docs. */
  documents: { label: string; href: string }[];
} = { responsibleAdult: { name: "Chinaza Aham-Neze", role: "our adult advisor, who helps guide Omelora's direction", email: "contact@omelora.org", profileUrl: "https://www.linkedin.com/in/chinaza-aham-neze/" }, publicLedgerUrl: "https://hcb.hackclub.com/omelora/ledger", sponsorListingUrl: "https://hcb.hackclub.com/omelora", sponsorFee: "Hack Club keeps 7% of what we raise. It covers the bookkeeping, tax filings and yearly audits.", documents: [{ label: "IRS letter confirming The Hack Foundation's 501(c)(3) status (PDF)", href: "/docs/hack-foundation-irs-letter.pdf" }] };
