import type { NextConfig } from "next";

// Product photos uploaded in the admin live in each environment's media bucket
// (khurafaati-infra, modules/environment/storage.tf: "<project id>-media").
const MEDIA_BUCKETS = ["khurafaati-dev-media", "khurafaati-staging-media", "khurafaati-prod-media"];

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    remotePatterns: MEDIA_BUCKETS.map(
      (bucket) => new URL(`https://storage.googleapis.com/${bucket}/products/**`),
    ),
  },
  partialPrefetching: true,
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
