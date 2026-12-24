import { type Post, formatDate } from "./posts";
import { SITE_NAME, SOCIAL_LINKS, absoluteUrl, canonicalUrl } from "./site";

const organization = {
  "@type": "Organization",
  "@id": `${canonicalUrl("/")}#organization`,
  name: SITE_NAME,
  url: canonicalUrl("/"),
};

export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { ...organization, logo: absoluteUrl("/avatar.jpg"), sameAs: SOCIAL_LINKS.map((link) => link.href) },
    {
      "@type": "WebSite",
      "@id": `${canonicalUrl("/")}#website`,
      name: SITE_NAME,
      url: canonicalUrl("/"),
      publisher: { "@id": organization["@id"] },
    },
  ],
};

export function blogPostingJsonLd(post: Post) {
  const date = formatDate(post.date);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    ...(date ? { datePublished: date } : {}),
    ...(post.cover ? { image: absoluteUrl(post.cover.src) } : {}),
    publisher: organization,
  };
}
