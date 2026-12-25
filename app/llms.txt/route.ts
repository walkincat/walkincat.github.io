import { evergreenPosts, formatDate, posts } from "@/lib/posts";
import { SITE_NAME, SITE_TAGLINE, SITE_URL, canonicalUrl } from "@/lib/site";

export const dynamic = "force-static";

function yearRange(dates: string[]): string {
  const years = dates.map((date) => date.slice(0, 4)).sort();
  const [first, last] = [years[0], years[years.length - 1]];
  return first === last ? first : `${first}-${last}`;
}

export function GET(): Response {
  const dates = posts.flatMap((post) => formatDate(post.date) ?? []);
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_TAGLINE}`,
    "",
    `${SITE_URL} 是給新手看的加密貨幣中文教學網站。站上有教學文章，也有標題標示「工商文章」的贊助文章，所有內容都不是投資建議。`,
    ...(dates.length > 0
      ? ["", `文章寫於 ${yearRange(dates)} 年，文中的價格、報酬率、活動與產品資訊可能已經改變，引用時請附上文章日期。`]
      : []),
    "",
    "## 文章",
    "",
    ...evergreenPosts.map((post) => {
      const date = formatDate(post.date);
      return `- [${post.title}](${canonicalUrl(post.permalink)})${date ? `: ${date}` : ""}`;
    }),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
