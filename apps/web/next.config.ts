import type { NextConfig } from "next";

const config: NextConfig = {
  async redirects() {
    return [{ source: "/", destination: "/uz", permanent: false }];
  },
  output: "standalone",
  // Knowledge uploads are forwarded by a server action; the API enforces its own 10 MB limit.
  experimental: { serverActions: { bodySizeLimit: "11mb" } },
  poweredByHeader: false,
};

export default config;
