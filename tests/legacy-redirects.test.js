import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LEGACY_POST_SLUGS, legacyPostPath } from "../lib/legacy-posts";
import { newPostPath, redirectHtml, writeLegacyRedirects } from "../scripts/legacy-redirects";
import { OUT, SITE, canonicalsOf, readOut } from "./helpers.js";

// Issue #15: the 46 old Hexo URLs /post/<slug>.html must open the new post page.
const CONTENT = join(import.meta.dir, "..", "content");
const refreshOf = (html) => [...html.matchAll(/<meta http-equiv="refresh" content="0; url=([^"]*)">/g)].map((m) => m[1]);
const jsTargetOf = (html) => [...html.matchAll(/location\.replace\("([^"]*)" \+ location\.search \+ location\.hash\)/g)].map((m) => m[1]);

describe("legacy slug list", () => {
  test("has exactly 46 unique slugs", () => {
    expect(LEGACY_POST_SLUGS.length).toBe(46);
    expect(new Set(LEGACY_POST_SLUGS).size).toBe(46);
  });

  test.each(LEGACY_POST_SLUGS)("%s is still a post in content/", (slug) => {
    expect(existsSync(join(CONTENT, `${slug}.md`))).toBe(true);
  });
});

describe("out/post/ holds one redirect page per legacy slug", () => {
  test("out/post/ has exactly the 46 legacy pages", () => {
    const files = readdirSync(join(OUT, "post")).sort();
    expect(files).toEqual(LEGACY_POST_SLUGS.map((s) => `${s}.html`).sort());
  });

  test.each(LEGACY_POST_SLUGS)("%s: refresh, JS and canonical all point at a page that exists", (slug) => {
    const html = readOut(legacyPostPath(slug));
    const path = newPostPath(slug);
    expect(refreshOf(html)).toEqual([path]);
    expect(jsTargetOf(html)).toEqual([path]);
    expect(canonicalsOf(html)).toEqual([`${SITE}${path}`]);
    const target = readOut(join(path, "index.html"));
    expect(canonicalsOf(target)).toEqual([`${SITE}${path}`]);
  });

  test("redirect pages are not in the sitemap", () => {
    expect(readOut("sitemap.xml")).not.toContain("/post/");
  });
});

describe("generator", () => {
  test("refuses slugs that could break out of the HTML or the URL", () => {
    for (const bad of ['a"b', "a/b", "../x", "a b", "<x>", ""]) expect(() => redirectHtml(bad)).toThrow();
  });

  test("fails when a redirect target is missing from out/", () => {
    const dir = mkdtempSync(join(tmpdir(), "wc-legacy-"));
    try {
      expect(() => writeLegacyRedirects(dir)).toThrow(/redirect targets missing/);
      expect(existsSync(join(dir, "post"))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
