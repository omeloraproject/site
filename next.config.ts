import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The old About page moved to /about (Our Story).
    return [{ source: "/why-us", destination: "/about", permanent: true }];
  },
};

export default nextConfig;
