import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { SITE, readOut } from "./helpers.js";

const CONTENT = join(import.meta.dir, "..", "content");
const WEEKLY = /^2023-[A-Za-z]+-W\d+$/;
const slugs = readdirSync(CONTENT)
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ""));
const isExpired = (slug) => /^expired: true$/m.test(readFileSync(join(CONTENT, `${slug}.md`), "utf8"));
const years = slugs.map((slug) => readFileSync(join(CONTENT, `${slug}.md`), "utf8").match(/^date: (\d{4})/m)[1]).sort();
const yearRange = [...new Set([years[0], years.at(-1)])].join("-");
const expired = slugs.filter(isExpired);
const weekly = slugs.filter((slug) => WEEKLY.test(slug));

const llms = readOut("llms.txt");
const listed = [...llms.matchAll(/\]\(([^)]*)\)/g)].map((m) => m[1]);

describe("llms.txt", () => {
  test("says what the site is, that sponsored posts are labelled, that nothing is investment advice, and when the posts were written", () => {
    expect(llms).toStartWith("# WalkinCat 走路貓\n");
    expect(llms).toContain("加密貨幣中文教學網站");
    expect(llms).toContain("站上有教學文章，也有標題標示「工商文章」的贊助文章，所有內容都不是投資建議。");
    expect(llms).toContain(`文章寫於 ${yearRange} 年`);
  });

  test("lists no expired post and no weekly digest", () => {
    expect(expired.length).toBeGreaterThan(0);
    expect(weekly.length).toBe(21);
    for (const slug of [...expired, ...weekly]) expect(llms).not.toContain(`/posts/${slug}/`);
  });

  test("lists every other post exactly once", () => {
    const evergreen = slugs.filter((slug) => !expired.includes(slug) && !weekly.includes(slug));
    expect([...listed].sort()).toEqual(evergreen.map((slug) => `${SITE}/posts/${slug}/`).sort());
  });
});
