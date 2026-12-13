import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["@node-rs/argon2"],
  // keep `next dev` from writing AGENTS.md into the project
  agentRules: false,
  experimental: { agentUpgrade: false },
  // local address of `next dev`, besides localhost
  allowedDevOrigins: ["taskmanager.com"],
};

export default config;
