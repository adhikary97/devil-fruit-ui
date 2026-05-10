import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: "images.api-onepiece.com",
        protocol: "https",
      },
      {
        hostname: "cd-opf.pages.dev",
        protocol: "https",
      },
    ],
  },
};

export default nextConfig;
