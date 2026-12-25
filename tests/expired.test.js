import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { SITE, canonicalsOf, isNoindex, readOut, robotsOf } from "./helpers.js";

const CONTENT = join(import.meta.dir, "..", "content");

// Expired sponsored posts and ended campaigns: banner + noindex,follow, kept online, left out of the sitemap.
// Panda 2026-12-04: bitgin ×4, mp-trend. Panda 2026-12-07: whalefin, woox, ascendex, matrixport.
// Panda 2026-12-07 10:50: whalefin-2.
// 2026-12-24, ended campaigns: ton-summer-lottery (a seven-day draw, post dated 2023-06-02),
// woonetwork-campaign (4/22 to 5/31, 2022), airdrop (7/20 to 7/25, 2021).
// Adding `expired: true` to another post must also add its slug here.
const EXPIRED = [
  "bitgin",
  "bitgin-move-brick-1",
  "bitgin-move-brick-2",
  "bitgin-move-brick-3",
  "mp-trend",
  "whalefin",
  "woox",
  "ascendex",
  "matrixport",
  "whalefin-2",
  "ton-summer-lottery",
  "woonetwork-campaign",
  "airdrop",
];

const BANNER = /<p class="wc-expired" role="note" data-expired-notice="true">/;
const slugs = readdirSync(CONTENT)
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ""));
const flagged = slugs.filter((slug) => /^expired: true$/m.test(readFileSync(join(CONTENT, `${slug}.md`), "utf8")));
const locs = [...readOut("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);

describe("expired posts", () => {
  test("the expired: true posts are exactly the expected list", () => {
    expect(flagged.sort()).toEqual([...EXPIRED].sort());
  });

  test.each(EXPIRED)("%s: noindex,follow meta, banner, canonical kept, not in the sitemap", (slug) => {
    const html = readOut(`posts/${slug}/index.html`);
    expect(robotsOf(html).map((c) => c.replace(/\s/g, ""))).toEqual(["noindex,follow"]);
    expect(html).toMatch(BANNER);
    expect(html).toContain("這是歷史存檔內容：文中的活動、優惠與年化報酬已過期，僅供回顧，不構成投資建議。");
    expect(canonicalsOf(html)).toEqual([`${SITE}/posts/${slug}/`]);
    expect(locs.some((loc) => loc.includes(`/posts/${slug}/`))).toBe(false);
  });

  test("robots.txt does not block them (crawlers must see the noindex)", () => {
    const robots = readOut("robots.txt");
    expect(robots).not.toMatch(/Disallow:/i);
  });

  test("the full article list marks each of them 已過期", () => {
    const html = readOut("posts/index.html");
    for (const slug of EXPIRED) {
      const row = html.match(new RegExp(`<li class="wc-row">(?:(?!</li>)[\\s\\S])*href="/posts/${slug}/"[\\s\\S]*?</li>`))?.[0];
      expect(row).toContain('<span class="wc-badge wc-badge--expired">已過期</span>');
    }
  });
});

describe("other posts are untouched", () => {
  const others = slugs.filter((slug) => !EXPIRED.includes(slug));
  test.each(others)("%s: indexable, no banner, in the sitemap", (slug) => {
    const html = readOut(`posts/${slug}/index.html`);
    expect(isNoindex(html)).toBe(false);
    expect(robotsOf(html)).toEqual([]);
    expect(html).not.toContain("data-expired-notice");
    expect(locs).toContain(`${SITE}/posts/${slug}/`);
  });
});
