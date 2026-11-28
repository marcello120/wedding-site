import type { NextConfig } from "next";
import { IMAGE_QUALITY, IMAGE_WIDTHS } from "./app/_lib/imageSizes";

const nextConfig: NextConfig = {
  // Keep image optimization within Vercel Hobby's 5,000 transformations/month.
  // Each (photo, width, format, quality) combination is one transformation, so
  // with ~500 gallery photos: 3 widths x 1 format x 1 quality = at most ~1,500.
  images: {
    deviceSizes: IMAGE_WIDTHS,
    imageSizes: [],
    formats: ["image/webp"],
    qualities: [IMAGE_QUALITY],
    // Re-optimizing an expired image counts as a new transformation, and the
    // default is only 4 hours. Photos never change, so cache for 31 days
    // (Vercel's maximum).
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;
