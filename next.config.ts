import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sunrise ships TypeScript source.
  transpilePackages: ["@omelora/sunrise"],
  async redirects() {
    // The old About page moved to /about (Our Story).
    // Old activities.omelora.org links. These run once that domain is added to this project.
    // Next keeps the query string on every redirect.
    const legacy = [{ type: "host" as const, value: "activities.omelora.org" }];
    return [
      { source: "/why-us", destination: "/about", permanent: true },
      // Buying items on project pages was removed.
      { source: "/projects/:slug/checkout", destination: "/projects/:slug", permanent: true },
      { source: "/programs", destination: "/volunteer", permanent: true },
      { source: "/", has: legacy, destination: "https://www.omelora.org/activities", permanent: true },
      { source: "/activities", has: legacy, destination: "https://www.omelora.org/activities", permanent: true },
      { source: "/:slug((?!api|_next).*)", has: legacy, destination: "https://www.omelora.org/activities/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
