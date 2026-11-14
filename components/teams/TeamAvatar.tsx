import { avatarColor } from "@/lib/avatar";

/** A Team's logo, or its initials on a steady color when there is no logo. */
export function TeamAvatar({ id, name, logoUrl, size = "md" }: { id: string; name: string; logoUrl: string | null; size?: "sm" | "md" | "lg" }) {
  const box = size === "lg" ? "h-20 w-20 text-2xl" : size === "sm" ? "h-9 w-9 text-sm" : "h-12 w-12 text-base";
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "T";
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={logoUrl} alt="" className={`${box} shrink-0 rounded-full border-2 border-background bg-background object-cover`} />
    );
  }
  return (
    <span aria-hidden className={`${box} flex shrink-0 items-center justify-center rounded-full border-2 border-background font-semibold text-white ${avatarColor(id)}`}>
      {initials}
    </span>
  );
}
