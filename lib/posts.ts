import { posts as allPosts } from "#content";
import { SITE_TAGLINE } from "./site";

export type Post = (typeof allPosts)[number];

/** Posts with a date come first (newest first); undated posts sort last, by title. */
export function sortPosts<T extends { date?: string; title: string }>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => {
    if (a.date && b.date) return b.date.localeCompare(a.date);
    if (a.date) return -1;
    if (b.date) return 1;
    return a.title.localeCompare(b.title);
  });
}

export const posts: Post[] = sortPosts(allPosts);

/** Posts that belong in the sitemap; expired posts are noindex. */
export const indexablePosts: Post[] = posts.filter((post) => !post.expired);

const WEEKLY_DIGEST_SLUG = /^2023-[A-Za-z]+-W\d+$/;

/** Posts listed in /llms.txt: indexable and not one of the 2023 weekly digests. */
export const evergreenPosts: Post[] = indexablePosts.filter((post) => !WEEKLY_DIGEST_SLUG.test(post.slug));

/** Meta description: the summary, prefixed with the title when another indexable post has the same summary. */
export function metaDescription(post: Post): string {
  if (!post.summary) return SITE_TAGLINE;
  const shared = indexablePosts.some((other) => other.slug !== post.slug && other.summary === post.summary);
  return shared ? `${post.title}｜${post.summary}` : post.summary;
}

export function getPost(slug: string): Post | undefined {
  return posts.find((post) => post.slug === slug);
}

export function formatDate(iso: string | undefined): string | undefined {
  return iso ? iso.slice(0, 10) : undefined;
}

/** Rough reading time for Traditional Chinese text (~400 characters per minute). */
export function readingMinutes(raw: string): number {
  const chars = raw.replace(/\s+/g, "").length;
  return Math.max(1, Math.round(chars / 400));
}
