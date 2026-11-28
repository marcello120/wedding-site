import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep image optimization within Vercel Hobby's 5,000 transformations/month.
  // Each (photo, width, format, quality) combination is one transformation, so
  // with ~500 gallery photos: 3 widths x 1 format x 1 quality = at most ~1,500.
  images: {
    // 640: thumbnails, 1080: phone full-screen / retina thumbnails, 2048: desktop full-screen
    deviceSizes: [640, 1080, 2048],
    imageSizes: [],
    formats: ["image/webp"],
    qualities: [75],
    // Re-optimizing an expired image counts as a new transformation, and the
    // default is only 4 hours. Photos never change, so cache for 31 days
    // (Vercel's maximum).
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;
