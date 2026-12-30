import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { legacyPostPath, LEGACY_POST_SLUGS } from "../lib/legacy-posts";
import { OUT, readOut } from "./helpers";

const GA_SRC = "https://www.googletagmanager.com/gtag/js?id=G-ZV83MTE5NJ";
const CF_SRC = "https://static.cloudflareinsights.com/beacon.min.js";

const redirects = new Set(LEGACY_POST_SLUGS.map((slug) => legacyPostPath(slug).replace(/^\//, "")));
const pages = [...new Glob("**/*.html").scanSync(OUT)].filter((rel) => !redirects.has(rel));
const inlineScripts = (html) => [...html.matchAll(/<script id="wc-analytics">([\s\S]*?)<\/script>/g)].map((m) => m[1]);

/** Runs the built inline script against a stub page and returns what it added. */
function run(script, hostname) {
  const added = [];
  const window = {};
  const document = {
    createElement: () => ({ attributes: {}, setAttribute(name, value) { this.attributes[name] = value; } }),
    head: { appendChild: (el) => added.push(el) },
  };
  // In a browser `dataLayer` is the global that `window.dataLayer` creates.
  new Function("window", "document", "location", `with (window) { ${script} }`)(window, document, { hostname });
  return { added, dataLayer: window.dataLayer?.map((args) => [...args]) };
}

describe("analytics in the built pages", () => {
  test("every page has the inline script exactly once and no static vendor tag", () => {
    expect(pages.length).toBeGreaterThan(50);
    for (const rel of pages) {
      const html = readOut(rel);
      expect({ rel, count: inlineScripts(html).length }).toEqual({ rel, count: 1 });
      expect(html).not.toMatch(/<(?:script|link)[^>]*(?:googletagmanager|cloudflareinsights)/);
    }
  });

  test("walkincat.org loads GA4 and the Cloudflare beacon once each", () => {
    const { added, dataLayer } = run(inlineScripts(readOut("index.html"))[0], "walkincat.org");
    expect(added.map((s) => s.src)).toEqual([GA_SRC, CF_SRC]);
    expect(added.every((s) => s.async)).toBe(true);
    expect(added[1].type).toBe("module");
    expect(JSON.parse(added[1].attributes["data-cf-beacon"])).toEqual({ token: "d9c380ee2f7249e7aee57752b30488db" });
    expect(dataLayer.map((args) => args[0])).toEqual(["js", "config"]);
    expect(dataLayer[1][1]).toBe("G-ZV83MTE5NJ");
  });

  test.each(["localhost", "127.0.0.1", "walkincat.github.io", "preview.walkincat.org", "walkincat.org.example.com"])("%s loads nothing", (host) => {
    expect(run(inlineScripts(readOut("index.html"))[0], host)).toEqual({ added: [], dataLayer: undefined });
  });
});
