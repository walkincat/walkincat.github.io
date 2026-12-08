# 舊網址 /post/<slug>.html 靜態導向頁

日期：2026-12-08（issue #15）

## 做了什麼

- `lib/legacy-posts.ts`：舊 Hexo 部落格 46 個 slug 的固定清單（取自遷移 commit `120b244` 的 `content/*.md`；Substack 11 篇沒有舊網址，不列）。
- `scripts/legacy-redirects.ts`：建置最後一步，為每個 slug 寫 `out/post/<slug>.html`：`<link rel="canonical">` 指向 `https://walkincat.org/posts/<slug>/`、0 秒 meta refresh、JS `location.replace`（保留 query 與 `#`）、頁面上一條可點的連結。目標頁不在 `out/` 就讓建置失敗。用 `WC_CONTENT_DIR` 跑 fixture 建置時跳過。
- `package.json` 的 `build` 接上這一步；README 補說明。
- `tests/legacy-redirects.test.js`：清單 46 個且不重複、每個 slug 仍在 `content/`、`out/post/` 剛好 46 頁、每頁的 refresh／JS／canonical 都指向存在的新頁且與新頁 canonical 一致、不進 sitemap、產生器擋不安全 slug、目標缺頁時失敗。`bun test` 已在 CI 跑。

## 為什麼

GitHub Pages 不能設 301，舊網址原本全部 404。

## 不碰

`.github/workflows`、部署設定、Next 路由與版面、sitemap 程式、文章內容、robots.txt。
