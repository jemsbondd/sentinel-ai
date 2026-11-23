import type { NextConfig } from "next";

const config: NextConfig = {
  async redirects() {
    return [{ source: "/", destination: "/uz", permanent: false }];
  },
  output: "standalone",
  poweredByHeader: false,
};

export default config;
