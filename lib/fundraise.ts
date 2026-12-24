import { cache } from "react";
import { BRAND } from "@omelora/sunrise/brand";

/** Public fundraiser pages and checkout. */
export const FUNDRAISE_URL = (process.env.FUNDRAISE_URL ?? "https://fundraise.omelora.org").replace(/\/$/, "");

/** Where clubs register and run everything, and where volunteers sign in. */
export const BRIDGE_URL = (process.env.BRIDGE_URL ?? BRAND.bridgeUrl).replace(/\/$/, "");

/** The registration page, for one project when there is one. A club's own code skips the search for its name. */
export const registerUrl = (slug?: string, code?: string) =>
  `${BRIDGE_URL}/join${slug ? `/${encodeURIComponent(slug)}` : ""}${code && /^[a-zA-Z0-9]{14}$/.test(code) ? `?invite=${code}` : ""}`;

export type ClubOption = { id: string; name: string; location?: string; /** Already signed up for the current project. */ taken: boolean };

/** The club behind a sign-up link, or null if the link isn't real or Fundraise can't be reached. */
export const clubFromCode = cache(async (code: string | undefined): Promise<(ClubOption & { code: string }) | null> => {
  if (!code || !/^[a-zA-Z0-9]{14}$/.test(code)) return null;
  try {
    const res = await fetch(`${FUNDRAISE_URL}/api/clubs?code=${code}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    return res.ok ? { ...((await res.json()) as { club: ClubOption }).club, code } : null;
  } catch {
    return null;
  }
});
