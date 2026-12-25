import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { OUT, SITE, isNoindex, readOut } from "./helpers.js";

const jsonLdOf = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const decode = (text) =>
  text.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: "WalkinCat 走路貓",
  url: `${SITE}/`,
};

describe("home page JSON-LD", () => {
  const html = readOut("index.html");
  const [data, ...rest] = jsonLdOf(html);
  const [organization, website] = data["@graph"];

  test("is one graph with the Organization and the WebSite", () => {
    expect(rest).toEqual([]);
    expect(data["@graph"].map((node) => node["@type"])).toEqual(["Organization", "WebSite"]);
    expect(organization).toMatchObject(ORGANIZATION);
    expect(website).toMatchObject({ name: ORGANIZATION.name, url: `${SITE}/`, publisher: { "@id": ORGANIZATION["@id"] } });
  });

  test("sameAs is exactly the social links shown in the footer", () => {
    const social = html.match(/<ul class="wc-social">([\s\S]*?)<\/ul>/)[1];
    expect(organization.sameAs).toEqual([...social.matchAll(/href="([^"]*)"/g)].map((m) => m[1]));
  });

  test("logo is a file on this site", () => {
    expect(existsSync(join(OUT, new URL(organization.logo).pathname))).toBe(true);
  });
});

describe("post JSON-LD", () => {
  const pages = readdirSync(join(OUT, "posts"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({ slug: d.name, html: readOut(`posts/${d.name}/index.html`) }));
  const indexable = pages.filter((p) => !isNoindex(p.html));
  const noindex = pages.filter((p) => isNoindex(p.html));

  test.each(indexable.map((p) => [p.slug, p.html]))("%s: BlogPosting matches the visible title, date and cover", (_slug, html) => {
    const headline = decode(html.match(/<h1 class="wc-post__title">([^<]*)<\/h1>/)[1]);
    const datePublished = html.match(/<time class="wc-post__date"[^>]*>([^<]*)<\/time>/)[1];
    const cover = html.match(/<div class="wc-cover wc-post__cover"><img src="([^"]*)"/)?.[1];
    expect(jsonLdOf(html)).toEqual([
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline,
        datePublished,
        ...(cover ? { image: `${SITE}${cover}` } : {}),
        publisher: ORGANIZATION,
      },
    ]);
  });

  test("both posts with a cover and posts without one are covered", () => {
    const withImage = indexable.filter((p) => jsonLdOf(p.html)[0].image);
    expect(withImage.length).toBeGreaterThan(0);
    expect(withImage.length).toBeLessThan(indexable.length);
  });

  test("noindex posts have none", () => {
    expect(noindex.length).toBeGreaterThan(0);
    for (const p of noindex) expect(jsonLdOf(p.html)).toEqual([]);
  });
});
