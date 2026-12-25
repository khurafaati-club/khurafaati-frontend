import type { NextConfig } from "next";

// Product photos uploaded in the admin live in each environment's media bucket
// (khurafaati-infra, modules/environment/storage.tf: "<project id>-media").
const MEDIA_BUCKETS = ["khurafaati-dev-media", "khurafaati-staging-media", "khurafaati-prod-media"];

const nextConfig: NextConfig = {
  // A self-contained server for the Docker image (see Dockerfile). Vercel packs the site its own way.
  output: process.env.VERCEL ? undefined : "standalone",
  poweredByHeader: false,
  cacheComponents: true,
  images: {
    remotePatterns: MEDIA_BUCKETS.map(
      (bucket) => new URL(`https://storage.googleapis.com/${bucket}/products/**`),
    ),
  },
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
