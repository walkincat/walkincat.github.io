# 過期工商文章：橫幅＋noindex，不刪

日期：2026-12-04（Panda 定案「加過期橫幅＋noindex，不刪」）

## 做了什麼

- velite schema 新增 `expired`（boolean，預設 `false`）。
- 5 篇文章 frontmatter 加 `expired: true`，內文不動：
  `bitgin`、`bitgin-move-brick-1`、`bitgin-move-brick-2`、`bitgin-move-brick-3`、`mp-trend`。
- 文章頁：
  - `<meta name="robots" content="noindex, follow">`（`pageMetadata({ noindex })`）；canonical 照舊保留。
  - 標題下方、摘要上方加橫幅 `components/ExpiredNotice.tsx`（`<p class="wc-expired" role="note" data-expired-notice>`），開頭粗體「已過期」。
- `sitemap.xml` 改用 `indexablePosts`，排除 expired 文章。
- 列表：「全部文章」每列加「已過期」小標；卡片的「非投資建議」前加「已過期・」。
- 樣式用既有 amber token（`--wc-amber-100/500/700`、`--wc-ink`）。

## 為什麼

這 5 篇是 2021 年的工商／產品介紹，寫著「30~40% APY」「年化最高 80% 保本」，活動與條件都已失效。留著當存檔，但不讓搜尋引擎繼續推薦，讀者一進頁面就看得到已過期。

## 刻意的選擇

- `robots.txt` 不擋這些路徑：擋了 Google 就讀不到 noindex。
- 列表仍顯示這 5 篇（加「已過期」小標），站內使用者仍找得到存檔。
- 本站沒有 RSS，所以沒有 RSS 要處理。

## 不碰

文章內文、`risk_note`、README.md／AGENTS.md／CLAUDE.md、CNAME、DNS、`.github/workflows`、robots.txt 規則。

## 檢查

`tests/expired.test.js`：expired 清單固定為上面 5 篇（新增旗標要同步改清單）、每篇有 noindex,follow 與橫幅且不在 sitemap、robots.txt 沒有 Disallow、列表有「已過期」、其他 52 篇沒有 noindex／橫幅且在 sitemap。
