# llms.txt、JSON-LD、描述不重複

日期：2026-12-24

## 做了什麼

- `app/llms.txt/route.ts`：建置時由文章資料產生 `/llms.txt`：網站說明（教學文章與標示「工商文章」的贊助文章）、非投資建議、文章年份、23 篇常青文章（未過期且 slug 不符 `^2023-[A-Za-z]+-W\d+$`）。
- `lib/json-ld.ts`、`components/JsonLd.tsx`：首頁 Organization＋WebSite；可索引文章 BlogPosting（標題、日期、有封面才有圖、publisher）。頁面沒有作者，所以不標 author。
- `lib/posts.ts` 的 `metaDescription`：可索引文章摘要相同時，meta description 前面加文章標題（2023-April-W1、2023-Mar-W1、2023-Mar-W2）。頁面上的摘要不變。沒有摘要的文章用標題。
- 三篇已結束的活動文 frontmatter 加 `expired: true`（橫幅、noindex、離開 sitemap／llms.txt／JSON-LD）：`woonetwork-campaign`（內文：4/22～5/31，文章 2022 年）、`airdrop`（內文：7/20～7/25，文章 2021 年）、`ton-summer-lottery`（內文只寫為期七天、沒寫截止日；文章日期 2023-06-02，據此推算已結束）。
- 測試：`tests/llms.test.js`、`tests/json-ld.test.js`、`tests/seo.test.js` 的標題與描述唯一性。

## 為什麼

首頁與文章沒有結構化資料、沒有 `/llms.txt`，三篇週報共用同一句描述。

## 不碰

文章內文、risk_note 規則、既有的 noindex、舊網址導向頁、分析碼、部署設定。
