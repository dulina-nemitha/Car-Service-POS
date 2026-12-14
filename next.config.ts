import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    "/api/**/*": ["./prisma/dev.db", "./node_modules/.prisma/client/**/*"],
    "/*": ["./prisma/dev.db", "./node_modules/.prisma/client/**/*"],
  },
};

export default nextConfig;
