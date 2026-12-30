import type { MetadataRoute } from "next";

// Demo content is intentionally excluded from search indexing.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        disallow: ["/"],
      },
    ],
  };
}
