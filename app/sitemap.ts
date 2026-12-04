import type { MetadataRoute } from "next";
import { indexablePosts } from "@/lib/posts";
import { canonicalUrl } from "@/lib/site";

export const dynamic = "force-static";

// Only indexable pages: /news, the 404 page and expired posts are noindex and stay out.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: canonicalUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: canonicalUrl("/posts/"), changeFrequency: "weekly", priority: 0.8 },
    ...indexablePosts.map((post) => ({
      url: canonicalUrl(post.permalink),
      lastModified: post.date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
