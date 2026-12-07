# 過期工商文章第二批：whalefin、woox、ascendex、matrixport

日期：2026-12-07（Panda 10:10 核准，比照 #12）

## 做了什麼

- 4 篇 frontmatter 最後加一行 `expired: true`，其他欄位與內文不動：
  `whalefin`、`woox`、`ascendex`、`matrixport`。
- `tests/expired.test.js` 的 `EXPIRED` 清單從 5 篇擴為 9 篇。

## 自動生效（#12 既有機制，本次沒改程式）

- 文章頁 `<meta name="robots" content="noindex, follow">`，canonical 照舊。
- 標題下方過期橫幅。
- `sitemap.xml` 排除：`<loc>` 54 → 50。
- 「全部文章」列表加「已過期」小標。

## 不碰

velite schema、版面元件、sitemap 程式、robots.txt、CSS、文章內文、`risk_note`、圖片、`.github/workflows`、README.md／AGENTS.md／CLAUDE.md。

`content/whalefin-2.md` 同為 Amber Group／WhaleFin 工商文，但不在本次名單，維持可索引。

## 檢查

`tests/expired.test.js`：expired 清單固定為 9 篇、每篇有 noindex,follow 與橫幅且不在 sitemap、robots.txt 沒有 Disallow、列表 9 列有「已過期」、其他 48 篇（含 `whalefin-2`）沒有 noindex／橫幅且在 sitemap。
