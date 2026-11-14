export type ProgramCard = { title: string; body: string; image: string; href: string; cta: string };

export type SocialLink = {
  platform: string;
  icon: "ig" | "li" | "tt" | "email";
  href: string;
};

export type SiteData = {
  alert?: { enabled: boolean; text: string; href?: string };
  hero: { donateLabel: string; donateLink: string };
  programCards: ProgramCard[];
  social: SocialLink[];
};

export const SITE: SiteData = {
  alert: {
    enabled: true,
    text: "New: Omelora Leadership Team 2026-2027 Applications OPEN. Deadline: May 18th, 2026 11:59 PM EST.",
    href: "https://forms.gle/NKnGwbrvyH5rgxDDA",
  },
  hero: {
    donateLabel: "Donate",
    donateLink: "https://givebutter.com/kfk2025",
  },


  // "Our Programs" cards on the home page. Each card links to its application form.
  programCards: [
    {
      title: "Volunteer With Omelora",
      body: "Volunteering with Omelora is flexible and open to everyone. Earn hours from wherever you are through our education and fundraising programs, from making workbooks and letters to running drives and fundraisers.",
      image: "/imgs/mlsf.jpg",
      href: "https://forms.fillout.com/t/2VfsyEfiduus",
      cta: "Apply to volunteer",
    },
    {
      title: "Start a Chapter",
      body: "Omelora Chapters bring the mission local. Each chapter is a youth-led team that organizes at least one supply drive and one fundraiser per semester, meets monthly for hands-on activities like letter making and kit packing, and donates directly to local youth learning centers. Chapter leaders earn volunteer hours for every event they run.",
      image: "/imgs/fundraiser.png",
      href: "https://forms.fillout.com/t/de4P1gNPHDus",
      cta: "Apply to start a chapter",
    },
  ],

  social: [
    { platform: "Instagram", icon: "ig",    href: "https://instagram.com/omeloraproject" },
    { platform: "LinkedIn",  icon: "li",    href: "https://linkedin.com/company/omelora" },
    { platform: "TikTok",    icon: "tt",    href: "https://tiktok.com/@omeloraproject" },
    { platform: "Email",     icon: "email", href: "mailto:contact@omelora.org" },
  ],
};
