# 過期工商文章：whalefin-2

日期：2026-12-07（Panda 10:50 核准，比照 #13）

## 做了什麼

- `content/whalefin-2.md` frontmatter 最後加一行 `expired: true`，其他欄位與內文不動。
- `tests/expired.test.js` 的 `EXPIRED` 清單從 9 篇擴為 10 篇。

## 自動生效（#12 既有機制，本次沒改程式）

- 文章頁 `<meta name="robots" content="noindex, follow">`，canonical 照舊。
- 標題下方過期橫幅。
- `sitemap.xml` 排除：`<loc>` 50 → 49。
- 「全部文章」列表加「已過期」小標。

## 不碰

velite schema、版面元件、sitemap 程式、robots.txt、CSS、其他文章、文章內文、`risk_note`、圖片、`.github/workflows`、README.md／AGENTS.md／CLAUDE.md。

## 檢查

`tests/expired.test.js`：expired 清單固定為 10 篇、每篇有 noindex,follow 與橫幅且不在 sitemap、robots.txt 沒有 Disallow、列表 10 列有「已過期」、其他 47 篇沒有 noindex／橫幅且在 sitemap。
