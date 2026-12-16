import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standard protections: only Omelora pages can show this one in a frame, and other sites don't learn which page someone came from.
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://*.omelora.org" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }];
  },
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
