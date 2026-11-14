"use client";

import { useState } from "react";
import { LuShare2 as Share2 } from "react-icons/lu";
import { typography } from "@/styles/typography";

/** Opens the phone share sheet, or copies the link on desktop. */
/** `unstyled` drops the built-in full-width button look so the caller can style it. */
export function ShareButton({ label = "Share", url, className = "", unstyled = false }: { label?: string; url?: string; className?: string; unstyled?: boolean }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const link = url ?? window.location.href;
    try {
      if (navigator.share) await navigator.share({ url: link });
      else {
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {}
  }
  return (
    <button type="button" onClick={share} className={unstyled ? className : `flex h-11 w-full items-center justify-center gap-2 rounded-md ${typography.button} ${typography.buttonSecondary} ${className}`}>
      <Share2 className={unstyled ? undefined : "h-4 w-4"} aria-hidden />
      <span aria-live="polite">{copied ? "Link copied" : label}</span>
    </button>
  );
}
