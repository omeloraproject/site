"use client";
import { buttonClasses } from "@omelora/sunrise";
import { useSyncExternalStore } from "react";

/** Bridge leaves a list of joined roles in this cookie. It has role names only, and nothing about the person. */
const joined = (slug: string) => document.cookie.split("; ").some((c) => c.startsWith("omelora_roles=") && c.slice(14).split(".").includes(slug));
const never = () => () => {};

/** "Join activity", or "Continue in Bridge" on a device where they've already joined. Both go to the same place, so a missing cookie never blocks anyone. */
export function JoinButton({ slug, href, className }: { slug: string; href: string; className?: string }) {
  const back = useSyncExternalStore(never, () => joined(slug), () => false);
  return <a href={href} className={buttonClasses({ size: "lg", className })}>{back ? "Continue in Bridge" : "Join activity"}</a>;
}
