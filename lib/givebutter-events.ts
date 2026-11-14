/**
 * Givebutter's modern widgets loader does not expose window.Givebutter.
 * The donation iframe still posts Element-style events to the parent page
 * (givebutter: true, event: "donation.complete", …). This bridge listens for
 * those postMessages and exposes the documented command API:
 *
 *   window.Givebutter('addEventListener', window.Givebutter.EVENT.DONATION.COMPLETE, cb)
 *
 * LIMITATION (from Givebutter docs): donation.complete is fired in the browser
 * and could be faked. Acceptable here for low-stakes volunteer credit tracking,
 * not for financial-grade verification of money movement.
 */

export type GivebutterDonationEvent = {
  givebutter?: boolean;
  dataFormat?: number;
  event?: string;
  total?: number;
  amount?: number;
  donated?: number;
  frequency?: string;
  method?: string;
  currency?: string;
  comment?: string;
  message?: string;
  note?: string;
  sessionId?: string;
  donor?: {
    name?: string;
    email?: string;
    [key: string]: unknown;
  };
  campaign?: {
    code?: string;
    title?: string;
    url?: string;
  };
  [key: string]: unknown;
};

type GivebutterListener = (donationObj: GivebutterDonationEvent) => void;

type GivebutterApi = {
  (
    command: "addEventListener",
    event: string,
    callback: GivebutterListener
  ): void;
  (command: string, ...args: unknown[]): void;
  EVENT: {
    READY: string;
    DONATION: {
      STARTED: string;
      PAYING: string;
      COMPLETE: string;
    };
  };
  __omeloraBridge?: true;
};

declare global {
  interface Window {
    Givebutter?: GivebutterApi;
  }
}

const ALLOWED_ORIGINS = [
  "https://givebutter.com",
  "https://demo.givebutter.com",
  "https://givebutter.test",
];

const EVENT = {
  READY: "ready",
  DONATION: {
    STARTED: "donation.started",
    PAYING: "donation.paying",
    COMPLETE: "donation.complete",
  },
} as const;

export function ensureGivebutterEventBridge(): GivebutterApi {
  if (typeof window === "undefined") {
    throw new Error("Givebutter event bridge is client-only");
  }

  const existing = window.Givebutter;
  if (existing?.__omeloraBridge) {
    return existing;
  }

  const listeners: Record<string, GivebutterListener[]> = {};

  const api = ((command: string, ...args: unknown[]) => {
    if (command === "addEventListener") {
      const event = args[0];
      const callback = args[1];
      if (typeof event !== "string" || typeof callback !== "function") return;
      (listeners[event] ||= []).push(callback as GivebutterListener);
      return;
    }
  }) as GivebutterApi;

  api.EVENT = EVENT;
  api.__omeloraBridge = true;

  window.addEventListener("message", (messageEvent) => {
    if (!ALLOWED_ORIGINS.includes(messageEvent.origin)) return;

    const data = messageEvent.data as GivebutterDonationEvent | string | null;
    if (!data || typeof data !== "object") return;
    if (!data.givebutter || typeof data.event !== "string") return;

    for (const callback of listeners[data.event] ?? []) {
      try {
        callback(data);
      } catch (error) {
        console.error("[givebutter] listener error for", data.event, error);
      }
    }
  });

  window.Givebutter = api;
  return api;
}
