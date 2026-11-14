import { FaEnvelope, FaInstagram, FaLinkedin, FaTiktok } from "react-icons/fa6";
import type { SocialLink } from "@/lib/data";

export type SocialIconKey = SocialLink["icon"];

/** Font Awesome 6 brand marks — filled vectors, scale cleanly (no stroke clipping). */
const glyphs = {
  ig: FaInstagram,
  li: FaLinkedin,
  tt: FaTiktok,
  email: FaEnvelope,
} as const;

export function SocialIcon({
  icon,
  size = 24,
  className,
}: {
  icon: SocialIconKey;
  size?: number;
  className?: string;
}) {
  const Icon = glyphs[icon];
  return (
    <Icon
      className={["socialBrandIcon", className].filter(Boolean).join(" ")}
      size={size}
      aria-hidden
    />
  );
}
