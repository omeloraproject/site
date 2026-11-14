import { SITE } from "@/lib/data";

/**
 * Tells Google the organization's name, logo and social profiles, and that
 * the site is called "Omelora". This is what search results use for the
 * site name and knowledge panel; sitelinks come from having clear pages.
 */
export function SiteSchema() {
  const sameAs = SITE.social.map((s) => s.href).filter((href) => href.startsWith("http"));
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "NGO",
      name: "Omelora",
      url: "https://www.omelora.org",
      logo: "https://images.fillout.com/orgid-737092/flowpublicid-uti4bix9xv/widgetid-default/uLyhUKhp6oTaSjVFoLd2M8/LOGO.png",
      email: "contact@omelora.org",
      description:
        "Omelora is a youth-led nonprofit breaking barriers in education. We find what keeps students at learning centers from learning, build a fix, and rally student clubs to fund it.",
      sameAs,
    },
    { "@context": "https://schema.org", "@type": "WebSite", name: "Omelora", url: "https://www.omelora.org" },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
