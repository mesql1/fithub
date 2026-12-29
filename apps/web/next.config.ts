import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@fithub/api-client", "@fithub/design-tokens"],
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
