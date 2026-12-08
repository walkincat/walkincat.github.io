// Post-build step: write a static redirect page out/post/<slug>.html for every old Hexo URL.
// GitHub Pages cannot answer with a 301, so each page carries a canonical link to the new URL,
// a 0-second meta refresh, and a JS location.replace that keeps the query string (UTM) and #fragment.
// The build fails if a redirect target is not in out/.
// Builds against tests/fixtures/content (WC_CONTENT_DIR) have none of the legacy posts, so no pages are written.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LEGACY_POST_SLUGS, legacyPostPath } from "../lib/legacy-posts";
import { SITE_NAME, canonicalUrl } from "../lib/site";

const OUT = join(import.meta.dir, "..", "out");
const SLUG = /^[A-Za-z0-9-]+$/;

export const newPostPath = (slug: string) => `/posts/${slug}/`;

export function redirectHtml(slug: string): string {
  if (!SLUG.test(slug)) throw new Error(`unsafe slug for a redirect page: ${JSON.stringify(slug)}`);
  const path = newPostPath(slug);
  const canonical = canonicalUrl(path);
  return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<title>文章已搬到新網址｜${SITE_NAME}</title>
<link rel="canonical" href="${canonical}">
<meta http-equiv="refresh" content="0; url=${path}">
<script>location.replace("${path}" + location.search + location.hash);</script>
</head>
<body>
<p>這篇文章已搬到 <a href="${path}">${canonical}</a>。</p>
</body>
</html>
`;
}

export function writeLegacyRedirects(out: string): string[] {
  const missing = LEGACY_POST_SLUGS.filter((slug) => !existsSync(join(out, newPostPath(slug), "index.html")));
  if (missing.length) throw new Error(`redirect targets missing from out/: ${missing.map(newPostPath).join(", ")}`);
  mkdirSync(join(out, "post"), { recursive: true });
  return LEGACY_POST_SLUGS.map((slug) => {
    const rel = legacyPostPath(slug);
    writeFileSync(join(out, rel), redirectHtml(slug));
    return rel;
  });
}

if (import.meta.main) {
  if (process.env.WC_CONTENT_DIR) {
    console.log(`[legacy-redirects] skipped: WC_CONTENT_DIR=${process.env.WC_CONTENT_DIR} is not the site content`);
  } else {
    const written = writeLegacyRedirects(OUT);
    console.log(`[legacy-redirects] ${written.length} pages under out/post/`);
  }
}
