"use client";

import { useState } from "react";
import { LuShare2 as Share2 } from "react-icons/lu";
import { Button } from "@omelora/sunrise";

type Props = {
  label?: string;
  url?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
};

export function ShareButton({
  label = "Share",
  url,
  className,
  size = "md",
}: Props) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const link = url ?? window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ url: link });
      } else {
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {}
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      className={className}
      onClick={share}
    >
      <Share2 className="h-4 w-4" aria-hidden />
      <span aria-live="polite">
        {copied ? "Link copied" : label}
      </span>
    </Button>
  );
}
