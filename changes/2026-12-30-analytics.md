# 流量統計：GA4 與 Cloudflare Web Analytics

日期：2026-12-30

## 做了什麼

- `components/Analytics.tsx`：每頁一段 inline script，主機名稱是 `walkincat.org` 時才載入 GA4 與 Cloudflare beacon，兩者都是非同步。
- `app/layout.tsx` 放入元件；ID 與 token 在 `lib/site.ts`（都是公開值）。
- `tests/analytics.test.js`：每頁剛好一份；只有正式主機會載入。
- README 加「Analytics」一節。

## 為什麼

網站沒有流量數字。GA4 資源和其他網站共用，看報表時用主機名稱分開。

## 不碰

文章內文、舊網址導向頁（跳轉後的新頁才計一次）、部署設定。網站沒有隱私說明頁，這次沒有新增。
