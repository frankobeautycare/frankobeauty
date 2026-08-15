import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Admin-supplied product/catalogue image URLs can point anywhere (Drive,
    // Cloudinary, the client's own CDN, etc.) -- this is trusted admin input,
    // not user-generated content, so an open https allowlist is acceptable.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  eslint: {
    // Linting still runs in CI / `npm run lint`; don't let a stray warning
    // block production builds.
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
