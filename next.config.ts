import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Free Vercel tier: skip the image optimizer to avoid usage limits.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "ui-avatars.com" },
    ],
  },
};

export default nextConfig;
