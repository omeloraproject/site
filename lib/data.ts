export type SocialLink = {
  platform: string;
  icon: "ig" | "li" | "tt" | "email";
  href: string;
};

export type SiteData = {
  hero: { donateLabel: string; donateLink: string };
  social: SocialLink[];
};

export const SITE: SiteData = {
  hero: {
    donateLabel: "Donate",
    donateLink: "https://givebutter.com/kfk2025",
  },

  social: [
    { platform: "Instagram", icon: "ig",    href: "https://instagram.com/omeloraproject" },
    { platform: "LinkedIn",  icon: "li",    href: "https://linkedin.com/company/omelora" },
    { platform: "TikTok",    icon: "tt",    href: "https://tiktok.com/@omeloraproject" },
    { platform: "Email",     icon: "email", href: "mailto:contact@omelora.org" },
  ],
};
