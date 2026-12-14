# 公開 CI 改跑 GitHub-hosted runner

- 起因：Panda 2026-12-14 決定公開 repo 的 CI 一律跑 GitHub-hosted，取代 2026-11-21 起 push 到 `main` 跑 lab `[self-hosted, lab, public-isolated]` 的做法。
- 改動：`deploy-pages.yml` 的 `build`、`deploy` 兩個 job 的 `runs-on` 改成 `ubuntu-latest`；刪掉 lab 相關註解（`deploy-pages.yml` 的 Node 18 註解、`ci.yml` 的「lab 沒有 sudo」註解）。步驟與 job 名稱不變。
- 合併即部署：合併後第一次 `main` push 的「Deploy to GitHub Pages」run 會在 GitHub-hosted 上建置並部署到 walkincat.org；合併要 Panda 核准。
- 不碰：Pages 設定、自訂網域、網站程式與內容、`ci.yml` 的步驟（它本來就跑 GitHub-hosted）。
- Link check：GitHub-hosted 的 IP 打 `https://www.threads.net/@walkincat2020` 連兩次回 429（Threads 限流），`build-test` 因此紅。`scripts/link-rules.ts` 把 `threads.net`、`www.threads.net` 加進 `RATE_LIMITING_HOSTS`，Threads 的 429 和 Instagram 一樣只出 warning；其他主機的 429 仍擋，Threads 的其他錯誤（404、5xx、連不上）仍擋。測試：`tests/link-rules.test.ts`。
