import type { VercelConfig } from "@vercel/config/v1";

const config: VercelConfig = {
  buildCommand: "npm run build",
  framework: "nextjs",
};

export default config;
