import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product/certificate/event image URLs are pasted directly into Google
    // Sheets by the site owner and can point anywhere (a CDN, Cloudinary, a
    // public Drive link, etc.) -- this is trusted content-owner input, not
    // arbitrary user-generated content, so an open https allowlist is fine.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  eslint: {
    // Linting still runs in CI / `npm run lint`; don't let a stray warning
    // block production builds.
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
